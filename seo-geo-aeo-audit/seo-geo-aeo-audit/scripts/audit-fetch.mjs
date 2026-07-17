#!/usr/bin/env node
// scripts/audit-fetch.mjs
//
// Headless Chromium audit fetcher for the seo-geo-aeo-audit skill.
//
// Usage:
//   node audit-fetch.mjs <url> [--out <dir>] [--wait <ms>] [--no-screenshot]
//
// What it does:
//   1. Launches a real headless Chromium (via the Playwright Node.js API)
//   2. Navigates to <url>, waits for networkidle (handles JS-rendered SPAs)
//   3. Saves:
//        <out>/page.html            — fully-rendered DOM
//        <out>/viewport.png         — above-the-fold screenshot
//        <out>/fullpage.png         — full scrollable page screenshot
//        <out>/response.json        — status, final URL, headers, redirect chain
//        <out>/meta.json            — title, meta description, canonical, all
//                                     <meta> tags, all <link> tags, robots
//                                     directives
//        <out>/structure.json       — heading list, image/alt list, link list,
//                                     JSON-LD blocks, FAQ/HowTo detection
//   4. Prints a JSON manifest to stdout (caller pipes it into the audit).
//
// Notes:
//   - The script never throws on a non-2xx response. It captures the response
//     and continues so the audit can record the failure as a finding.
//   - The bot-protection fallback (e.g., Cloudflare interstitial) shows up
//     automatically because we let Playwright wait for networkidle.
//   - All paths are absolute so the skill's procedure can reference them
//     directly in the report.

// Resolve the globally-installed `playwright` package. The skill is intended
// to run inside the Mavis sandbox where `playwright` is installed at
// /usr/local/lib/node_modules. If you run this elsewhere, set NODE_PATH
// or `npm link playwright` so this import resolves.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
const candidates = [
  () => import("playwright"),
  () => import("/usr/local/lib/node_modules/playwright/index.mjs"),
  () => require("playwright"),
];
for (const load of candidates) {
  try {
    const mod = await load();
    chromium = mod.chromium;
    if (chromium) break;
  } catch {
    /* try next */
  }
}
if (!chromium) {
  throw new Error(
    "Could not resolve `playwright`. Install with `npm i -g playwright` " +
      "and `npx playwright install chromium`."
  );
}
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { argv, exit, stdout } from "node:process";

function parseArgs(args) {
  const out = { url: null, out: null, wait: 8000, screenshot: true };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--out") out.out = args[++i];
    else if (a === "--wait") out.wait = parseInt(args[++i], 10);
    else if (a === "--no-screenshot") out.screenshot = false;
    else if (!out.url) out.url = a;
  }
  if (!out.url) {
    console.error("Usage: node audit-fetch.mjs <url> [--out <dir>] [--wait <ms>] [--no-screenshot]");
    exit(2);
  }
  return out;
}

function sanitizeDomain(u) {
  try {
    return new URL(u).hostname.replace(/[^a-z0-9.-]/gi, "-");
  } catch {
    return "unknown-host";
  }
}

async function main() {
  const { url, out, wait, screenshot } = parseArgs(argv.slice(2));
  const sanitized = sanitizeDomain(url);
  const today = new Date().toISOString().slice(0, 10);
  const outDir = resolve(out || `/workspace/audit/${sanitized}-${today}`);
  await mkdir(outDir, { recursive: true });

  const browser = await chromium.launch({
    // Playwright 1.60 expects a boolean. `true` = headless-shell (smaller,
    // faster). We add --no-sandbox so the script works in container envs.
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    userAgent:
      "Mozilla/5.0 (compatible; Mavis-AuditBot/1.0; +https://mavis.local/audit) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();

  // Capture the full redirect chain
  const redirectChain = [];
  page.on("response", (resp) => {
    try {
      const req = resp.request();
      if (req.resourceType() === "document") {
        redirectChain.push({
          url: req.url(),
          status: resp.status(),
          location: resp.headers()["location"] || null,
        });
      }
    } catch {
      /* ignore */
    }
  });

  let navError = null;
  let response = null;
  try {
    response = await page.goto(url, {
      waitUntil: "networkidle",
      timeout: 30000,
    });
  } catch (e) {
    navError = String(e?.message || e);
  }

  // Give dynamic content a small extra beat to settle
  try {
    await page.waitForTimeout(wait);
  } catch {
    /* ignore */
  }

  // Extract everything we can in one pass
  const html = await page.content();

  const extracted = await page.evaluate(() => {
    const $ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const text = (el) => (el ? el.textContent.trim() : null);

    const title = text(document.querySelector("title"));
    const lang = document.documentElement.getAttribute("lang");

    const metaDesc = document
      .querySelector('meta[name="description"]')
      ?.getAttribute("content");
    const metaRobots = document
      .querySelector('meta[name="robots"]')
      ?.getAttribute("content");
    const metaViewport = document
      .querySelector('meta[name="viewport"]')
      ?.getAttribute("content");

    const canonical =
      document
        .querySelector('link[rel="canonical"]')
        ?.getAttribute("href") || null;

    const allMeta = $("meta").map((m) => ({
      name: m.getAttribute("name"),
      property: m.getAttribute("property"),
      content: m.getAttribute("content"),
      httpEquiv: m.getAttribute("http-equiv"),
    }));

    const allLinks = $("link[rel]").map((l) => ({
      rel: l.getAttribute("rel"),
      href: l.getAttribute("href"),
      type: l.getAttribute("type"),
    }));

    const headings = ["h1", "h2", "h3", "h4", "h5", "h6"].flatMap((tag) =>
      $(tag).map((h) => ({ level: parseInt(tag.slice(1), 10), text: text(h) }))
    );

    const images = $("img").map((img) => ({
      src: img.getAttribute("src"),
      alt: img.getAttribute("alt"),
      width: img.getAttribute("width"),
      height: img.getAttribute("height"),
      loading: img.getAttribute("loading"),
    }));

    const anchors = $("a[href]").map((a) => ({
      href: a.getAttribute("href"),
      text: (a.textContent || "").trim().slice(0, 200),
      rel: a.getAttribute("rel"),
      target: a.getAttribute("target"),
    }));

    const jsonLd = $('script[type="application/ld+json"]').map((s) => {
      try {
        return JSON.parse(s.textContent);
      } catch (e) {
        return { __invalid: true, raw: s.textContent.slice(0, 1000) };
      }
    });

    const microdata = $("[itemscope]").map((el) => ({
      type: el.getAttribute("itemtype"),
      html: el.outerHTML.slice(0, 500),
    }));

    const landmarks = {
      main: $("main").length,
      article: $("article").length,
      section: $("section").length,
      nav: $("nav").length,
      header: $("header").length,
      footer: $("footer").length,
      aside: $("aside").length,
    };

    const faq = {
      faqSectionHeuristic: /frequently\s*asked\s*questions/i.test(
        document.body.innerText
      ),
      questionCount: $('[itemtype*="Question"], .faq-question, .qa-question').length,
    };

    const tables = $("table").length;
    const lists = $("ul, ol").length;

    // Date / author / freshness signals
    const dateMeta =
      document
        .querySelector('meta[property="article:published_time"]')
        ?.getAttribute("content") ||
      document
        .querySelector('meta[name="date"]')
        ?.getAttribute("content") ||
      document
        .querySelector('meta[name="pubdate"]')
        ?.getAttribute("content") ||
      null;
    const modifiedMeta =
      document
        .querySelector('meta[property="article:modified_time"]')
        ?.getAttribute("content") ||
      document
        .querySelector('meta[name="last-modified"]')
        ?.getAttribute("content") ||
      null;

    // Visible first-paragraph snippet
    const firstPara = text(document.querySelector("main p, article p, p"));
    const wordCount = document.body.innerText
      .split(/\s+/)
      .filter(Boolean).length;

    // Meta refresh detection. We capture the first one we see; multiple
    // meta refreshes in a single document are a separate oddity.
    let metaRefresh = { present: false, url: null, delaySeconds: null };
    const refreshTag = document.querySelector(
      'meta[http-equiv="refresh" i]'
    );
    if (refreshTag) {
      const content = (refreshTag.getAttribute("content") || "").trim();
      // Common shapes: "0", "0;url=https://x", "5; url=/path", "5;URL=/path"
      const m = content.match(/^\s*(\d+)\s*(?:;\s*url\s*=\s*([^\s]+))?/i);
      if (m) {
        metaRefresh = {
          present: true,
          url: m[2] || pageUrl(),
          delaySeconds: parseInt(m[1], 10),
        };
      } else {
        metaRefresh = { present: true, url: null, delaySeconds: null, raw: content };
      }
    }
    function pageUrl() {
      return location.href;
    }

    return {
      title,
      lang,
      metaDescription: metaDesc,
      metaRobots,
      metaViewport,
      canonical,
      allMeta,
      allLinks,
      headings,
      images,
      anchors,
      jsonLd,
      microdata,
      landmarks,
      faq,
      tables,
      lists,
      datePublished: dateMeta,
      dateModified: modifiedMeta,
      firstParagraph: firstPara ? firstPara.slice(0, 500) : null,
      wordCount,
      bodyTextSample: document.body.innerText.slice(0, 4000),
      metaRefresh,
    };
  });

  // Capture screenshots
  let viewportShot = null;
  let fullPageShot = null;
  if (screenshot) {
    try {
      viewportShot = join(outDir, "viewport.png");
      await page.screenshot({ path: viewportShot, fullPage: false });
    } catch (e) {
      viewportShot = null;
    }
    try {
      fullPageShot = join(outDir, "fullpage.png");
      await page.screenshot({ path: fullPageShot, fullPage: true });
    } catch (e) {
      fullPageShot = null;
    }
  }

  await browser.close();

  // --- Redirect analysis --------------------------------------------------
  // We pre-compute everything SEO cares about from the raw chain + the
  // rendered page (meta refresh, canonical). The LLM audit reads this block
  // directly from response.json instead of doing regex over headers.
  const PERMANENT_STATUSES = new Set([301, 308]);
  const TEMPORARY_STATUSES = new Set([302, 303, 307]);
  const REDIRECT_STATUSES = new Set([
    ...PERMANENT_STATUSES,
    ...TEMPORARY_STATUSES,
  ]);

  const requestedUrl = url;
  const finalUrl = page.url();
  const finalStatus = response ? response.status() : null;

  // Loop detection: same URL seen twice in the chain (anywhere, including
  // cross-origin) means a redirect cycle.
  const seenUrls = new Set();
  let isLoop = false;
  let loopEntry = null;
  for (const hop of redirectChain) {
    if (seenUrls.has(hop.url)) {
      isLoop = true;
      loopEntry = hop.url;
      break;
    }
    seenUrls.add(hop.url);
  }

  // The 3xx hops (excluding the final 200/4xx/5xx). The last redirectChain
  // entry is usually the final document response, so we filter to 3xx.
  const redirectHops = redirectChain.filter((h) =>
    REDIRECT_STATUSES.has(h.status)
  );
  const hopCount = redirectHops.length;
  const statusTypes = redirectHops.map((h) => {
    if (PERMANENT_STATUSES.has(h.status)) return "permanent";
    if (TEMPORARY_STATUSES.has(h.status)) return "temporary";
    if (h.status === 300 || h.status === 305) return "other-redirect";
    return `unknown-${h.status}`;
  });

  const chainTable = redirectChain.map((h, i) => ({
    hop: i + 1,
    url: h.url,
    status: h.status,
    type: REDIRECT_STATUSES.has(h.status)
      ? PERMANENT_STATUSES.has(h.status)
        ? "permanent"
        : "temporary"
      : h.status === finalStatus
      ? "final"
      : "other",
    location: h.location,
  }));

  // Helpers for URL hygiene comparisons
  const host = (u) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "");
    } catch {
      return null;
    }
  };
  const isWww = (u) => {
    try {
      return new URL(u).hostname.startsWith("www.");
    } catch {
      return null;
    }
  };
  const protocol = (u) => {
    try {
      return new URL(u).protocol.replace(":", "");
    } catch {
      return null;
    }
  };

  const reqHost = host(requestedUrl);
  const finHost = host(finalUrl);
  const wwwConsistency = {
    requested: isWww(requestedUrl) ? "www" : "non-www",
    final: isWww(finalUrl) ? "www" : "non-www",
    consistent: reqHost === finHost, // same apex host regardless of www
  };

  const protocolMigration = {
    requested: protocol(requestedUrl),
    final: protocol(finalUrl),
    changed: protocol(requestedUrl) !== protocol(finalUrl),
  };

  // Canonical vs final URL match. Resolve the canonical href against the
  // page's origin to make the comparison meaningful.
  let canonicalMatchesFinal = null;
  let canonicalResolved = null;
  if (extracted.canonical) {
    try {
      canonicalResolved = new URL(extracted.canonical, finalUrl).href;
      // Strip trailing-slash differences and fragments for the comparison.
      const norm = (u) => {
        try {
          const x = new URL(u);
          x.hash = "";
          let p = x.pathname;
          if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
          return x.origin + p + x.search;
        } catch {
          return u;
        }
      };
      canonicalMatchesFinal = norm(canonicalResolved) === norm(finalUrl);
    } catch {
      canonicalMatchesFinal = null;
    }
  }

  const metaRefresh = extracted.metaRefresh || { present: false };

  // Composite signals the audit will read
  const urlChanged = requestedUrl !== finalUrl;
  const hasTerminalError = finalStatus != null && finalStatus >= 400;

  const redirectAnalysis = {
    requestedUrl,
    finalUrl,
    finalStatus,
    hopCount,
    redirectHopCount: hopCount,
    isLoop,
    loopEntry,
    hasTerminalError,
    urlChanged,
    chainTable,
    statusTypes,
    usesOnlyPermanent:
      hopCount > 0 && statusTypes.every((t) => t === "permanent"),
    usesAnyTemporary: statusTypes.some((t) => t === "temporary"),
    metaRefresh,
    canonical: {
      declared: extracted.canonical,
      resolved: canonicalResolved,
      matchesFinal: canonicalMatchesFinal,
    },
    wwwConsistency,
    protocolMigration,
  };

  // Persist artifacts
  await writeFile(join(outDir, "page.html"), html, "utf8");
  await writeFile(
    join(outDir, "response.json"),
    JSON.stringify(
      {
        requestedUrl: url,
        finalUrl: page.url(),
        status: response ? response.status() : null,
        headers: response ? response.headers() : null,
        redirectChain,
        redirectAnalysis,
        metaRefresh,
        navError,
        fetchTimestamp: new Date().toISOString(),
      },
      null,
      2
    ),
    "utf8"
  );
  await writeFile(
    join(outDir, "meta.json"),
    JSON.stringify(extracted, null, 2),
    "utf8"
  );
  await writeFile(
    join(outDir, "structure.json"),
    JSON.stringify(
      {
        headings: extracted.headings,
        images: extracted.images,
        anchors: extracted.anchors,
        jsonLd: extracted.jsonLd,
        microdata: extracted.microdata,
        landmarks: extracted.landmarks,
        faq: extracted.faq,
        tables: extracted.tables,
        lists: extracted.lists,
      },
      null,
      2
    ),
    "utf8"
  );

  const manifest = {
    url,
    sanitizedDomain: sanitized,
    outDir,
    artifacts: {
      page: join(outDir, "page.html"),
      response: join(outDir, "response.json"),
      meta: join(outDir, "meta.json"),
      structure: join(outDir, "structure.json"),
      viewportScreenshot: viewportShot,
      fullPageScreenshot: fullPageShot,
    },
    summary: {
      finalUrl: page.url(),
      status: response ? response.status() : null,
      title: extracted.title,
      metaDescription: extracted.metaDescription,
      canonical: extracted.canonical,
      h1Count: extracted.headings.filter((h) => h.level === 1).length,
      imageCount: extracted.images.length,
      imagesMissingAlt: extracted.images.filter((i) => i.alt === null).length,
      anchorCount: extracted.anchors.length,
      jsonLdCount: extracted.jsonLd.length,
      wordCount: extracted.wordCount,
      hasMain: extracted.landmarks.main > 0,
      hasArticle: extracted.landmarks.article > 0,
      hasFaqHeuristic: extracted.faq.faqSectionHeuristic,
      navError,
      redirectHopCount: redirectAnalysis.redirectHopCount,
      isRedirectLoop: redirectAnalysis.isLoop,
      canonicalMatchesFinal: redirectAnalysis.canonical.matchesFinal,
      hasMetaRefresh: redirectAnalysis.metaRefresh.present,
    },
  };

  await writeFile(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");

  stdout.write(JSON.stringify(manifest, null, 2) + "\n");
}

main().catch((e) => {
  console.error("audit-fetch.mjs fatal:", e);
  exit(1);
});

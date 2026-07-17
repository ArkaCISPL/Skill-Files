---
name: seo-geo-aeo-audit
description: |
  Audit a website URL for enterprise-grade SEO, GEO (Generative Engine Optimization for AI/LLM readers), and AEO (Answer Engine Optimization for featured snippets) compliance. Uses a real headless Chromium via Playwright so JS-rendered content is rendered, anti-bot interstitials are visible, and screenshots are real. Use when the user sends a URL and asks to "audit", "validate", "QA", or "check" a site. Triggers: "check this URL", "SEO audit", "AI readiness check", "validate my site", "GEO audit", "AEO audit", "is my site AI-friendly", "schema check". Do NOT use for: page-speed/performance testing (run Lighthouse separately), security penetration testing, accessibility (WCAG) audits, code refactoring, or content writing — those are different QA domains. Produces a structured markdown report with severity-tagged findings, fix recommendations, and embedded screenshots.
---

# SEO + GEO + AEO Audit

## Inputs to collect
- Target URL (required) — the page to audit
- Optional: business / industry context (sharpens content-quality judgments)
- Optional: target keywords (sharpens SEO heading / copy checks)
- Optional: a sitemap URL if a site-wide audit is wanted (default scope: the single URL plus `/robots.txt` and `/sitemap.xml` at the same origin)
- Optional: extra viewport widths (defaults: desktop 1280×800, mobile 390×844) — only useful if the user wants device-specific screenshots

## Tools
- **Primary fetcher**: `scripts/audit-fetch.mjs` — Node.js script that drives a real headless Chromium (via the installed `playwright` package) and dumps the rendered HTML, response headers, structured-data, headings, links, and screenshots to a per-URL artifact directory. See `references/playwright-usage.md` for direct Playwright CLI invocations (e.g., extra device-specific screenshots, HAR saves).
- **Static fetcher fallback**: `web_fetch` with `fetch_mode: "deep"` — used only for `/robots.txt` and `/sitemap.xml`, which Playwright doesn't need to render.
- **Why both**: Playwright is needed for the main page (JS rendering, screenshots, redirect chain). robots/sitemap are static text files — fetching them through a browser is wasteful and can be blocked.

## Procedure
1. Run the Playwright fetcher:
   ```
   node /workspace/.skills/seo-geo-aeo-audit/scripts/audit-fetch.mjs <url>
   ```
   It prints a JSON manifest to stdout and writes artifacts to `/workspace/audit/<sanitized-domain>-<YYYY-MM-DD>/`. Read the manifest, then read `meta.json` and `structure.json` for the audit input. The manifest gives you absolute paths to the screenshots for embedding in the report.
   Reason: a real browser is the only honest way to evaluate SEO/GEO/AEO on JS-heavy sites; static HTML fetches hide rendering bugs.
2. Fetch `<origin>/robots.txt` and `<origin>/sitemap.xml` with `web_fetch`. Treat any 4xx/5xx as SEO findings, not as errors.
   Reason: these global files affect every page's SEO and are a common silent gap.
3. Run the SEO checklist in `references/seo-checks.md`. For each check record: status (pass/warn/fail), severity, evidence (exact tag, text, or HTTP value from the artifacts), and a one-line fix. Cite the artifact path in the evidence column when relevant.
   - **Redirect sub-step**: read `response.json.redirectAnalysis` and run checks **SEO-10** (chain length), **SEO-11** (loop), **SEO-12** (status type), **SEO-13** (meta refresh), and **SEO-14** (canonical vs final URL). Use the pre-computed signals (`isLoop`, `usesOnlyPermanent`, `usesAnyTemporary`, `canonical.matchesFinal`, `metaRefresh`, `wwwConsistency`, `protocolMigration`) instead of re-parsing the raw `redirectChain`.
4. Run the GEO checklist in `references/geo-checks.md`. These are about whether AI/LLM systems can parse, summarize, and cite the page — judgment-heavy checks, not just tag presence. Use `bodyTextSample` from `meta.json` to read what an AI summarizer would actually see.
5. Run the AEO checklist in `references/aeo-checks.md`. Use `jsonLd` and the FAQ heuristic in `structure.json` to evaluate snippet-readiness.
6. Score per category 0–100. Weighting: pass = 1, warn = 0.5, fail = 0; normalize by check count. Composite = 50% SEO + 25% GEO + 25% AEO. Document the weighting in the report so the user can adjust.
   Reason: SEO checks are more binary and well-established; GEO/AEO are newer and partially subjective, so their weight is halved.
7. Assemble the report per `references/report-template.md`. Embed the viewport and full-page screenshots near the executive summary. Save to `/workspace/<sanitized-domain>-seo-geo-aeo-audit-<YYYY-MM-DD>.md` and surface via `<deliver-assets>` along with the artifact directory.

## Output contract
- One markdown report file with: executive summary (overall score, critical count, top-3 blockers), per-category findings tables, severity definitions, weighted score breakdown, prioritized action list, and embedded screenshots.
- Every finding cites the actual evidence (URL + the exact tag, text, or HTTP response from the artifacts). No paraphrased or invented evidence.
- Screenshots embedded from the artifact directory (use the absolute paths from the manifest).
- File path: `/workspace/<sanitized-domain>-seo-geo-aeo-audit-<YYYY-MM-DD>.md`, surfaced to the user via `<deliver-assets>`.
- Severity scale: Critical / High / Medium / Low / Info (see report template for definitions).

## Failure handling
- Playwright cannot launch (missing browser binaries) → run `npx playwright install chromium` and retry; if it still fails, fall back to `web_fetch` with `fetch_mode: "deep"` and downgrade the report by inserting a banner that screenshots are unavailable. See `references/playwright-usage.md` for the install command.
- `navError` is set in `response.json` (e.g., DNS, timeout) → report as a single Critical finding and stop the audit.
- Final response status is 4xx/5xx → record the actual status as a Critical SEO finding and stop; the page is unreachable for ranking purposes.
- `redirectAnalysis.isLoop === true` → record SEO-11 as Critical, emit a leading Critical banner in the report, and stop the rest of the audit at that point. Downstream content extraction is unreliable when the chain cycles, so SEO-12 / SEO-14 and most GEO/AEO checks will produce uninstantiable evidence.
- Anti-bot interstitial is rendered (Cloudflare, Akamai challenge page) → record a Medium SEO finding ("page returns a bot-challenge page to non-whitelisted UAs") and continue; the rendered HTML still reveals whether the challenge is real or just a banner.
- JS-rendered SPA returns a near-empty `<body>` (e.g., `<div id="root"></div>`) → flag as a High SEO/GEO finding ("content requires JavaScript to render; crawlers may see a shell only") and recommend SSR/pre-render. Do not pretend the empty HTML is the full page.
- Robots.txt or sitemap.xml is 4xx/5xx → Critical SEO finding, do not skip.
- User sends a non-URL input → ask for the URL; do not audit placeholders.

## Examples

**Input**: "Audit https://example.com for SEO and AI-readiness."

**What happens**:
- Runs `node audit-fetch.mjs https://example.com` → artifacts in `/workspace/audit/example.com-2026-07-14/`
- Fetches `/robots.txt` and `/sitemap.xml` via `web_fetch`
- Reads `manifest.json`, `meta.json`, `structure.json` from the artifact directory
- Produces `example-com-seo-geo-aeo-audit-2026-07-14.md` with executive summary, embedded viewport + full-page screenshots, SEO/GEO/AEO tables, prioritized action list
- Each finding cites the actual tag/text/HTTP value seen in the rendered page

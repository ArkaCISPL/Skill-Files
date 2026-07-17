# Playwright Usage

This skill uses the Playwright CLI and the Playwright Node.js API directly — no test runner, no config file. Here's what's available and when to reach for each.

---

## 1. Primary: `scripts/audit-fetch.mjs`

The skill's main fetcher. Run it for every audit:

```
node /workspace/.skills/seo-geo-aeo-audit/scripts/audit-fetch.mjs <url>
```

What you get back (artifact directory):

| File | Purpose |
|------|---------|
| `manifest.json` | Index of all artifacts + a `summary` block with key counts |
| `page.html` | Fully-rendered DOM after JS execution |
| `response.json` | Status, final URL, headers, redirect chain, nav error |
| `meta.json` | Title, meta description, canonical, all meta/link tags, lang, dates, word count, body text sample |
| `structure.json` | Headings, images (with alt), anchors, JSON-LD, microdata, landmark counts, FAQ heuristic, table/list counts |
| `viewport.png` | Above-the-fold screenshot at 1280×800 |
| `fullpage.png` | Full scrollable page screenshot |

Options:
- `--out <dir>` — override the artifact directory
- `--wait <ms>` — extra settle time after `networkidle` (default 8000)
- `--no-screenshot` — skip both screenshots (faster, useful for headless CI)

---

## 2. Direct Playwright CLI invocations

For ad-hoc captures that `audit-fetch.mjs` doesn't cover, use the CLI directly. All output goes to the current directory unless you give an absolute path.

### Mobile-viewport screenshot
```
playwright screenshot --device="iPhone 11" --full-page <url> mobile.png
```
Use this when the user asks for mobile SEO, or when the desktop view hides responsive bugs.

### Above-the-fold desktop screenshot (alternative to `audit-fetch.mjs`)
```
playwright screenshot --viewport-size=1280,800 <url> desktop.png
```

### HAR (HTTP Archive) save — for redirect chains, blocked assets, third-party calls
```
playwright open --save-har=traffic.har <url>
# Browser will open; close it manually after a few seconds
# Or, for headless HAR capture, write a tiny one-liner with `playwright cr` + Node script
```

### Save page as PDF
```
playwright pdf <url> page.pdf
```
Useful when the user wants a portable audit report artifact.

### Wait for a specific element
```
playwright screenshot --wait-for-selector="h1" --wait-for-timeout=2000 <url> after-h1.png
```

### Block service workers
```
playwright screenshot --block-service-workers <url> no-sw.png
```
Use when the site registers a service worker that would otherwise serve cached content during the audit.

### Emulate color scheme / language / geolocation
```
playwright screenshot --color-scheme=dark --lang=en-GB <url> dark-en.png
```
Only needed for very specific client requirements (dark-mode SEO, geo-targeted content verification).

---

## 3. Browser install

If `audit-fetch.mjs` errors with something like `Executable doesn't exist at .../.cache/ms-playwright/chromium-XXXX/chrome-linux/chrome`, install the browser:

```
npx playwright install chromium
```

For Firefox / WebKit (rarely needed for SEO audits):
```
npx playwright install firefox webkit
```

To install the OS-level dependencies the browser needs (root required):
```
npx playwright install-deps chromium
```

---

## 4. When to use which

| Need | Tool |
|------|------|
| Full audit (HTML + screenshots + structure) | `audit-fetch.mjs` |
| Mobile-only screenshot pass | `playwright screenshot --device=...` |
| Capture a specific viewport/element after a delay | `playwright screenshot --wait-for-selector=...` |
| Capture raw network traffic (HAR) | `playwright open --save-har=...` (or short Node script) |
| PDF of the page | `playwright pdf` |
| robots.txt / sitemap.xml | `web_fetch` — Playwright is overkill |

---

## 5. Anti-bot and rendering gotchas

- **Cloudflare / Akamai challenge pages**: Playwright renders them as they appear to a real browser. Record the challenge page in the report — don't pretend the page loaded.
- **Lazy-loaded images**: `audit-fetch.mjs` waits for `networkidle` + an extra settle window. If a site lazy-loads aggressively, increase `--wait`.
- **Service workers**: the fetcher doesn't block them by default. If the site serves stale content via SW, add `--block-service-workers` to `audit-fetch.mjs` (currently a TODO — pass via env var or extend the script).
- **Cookies / auth walls**: `audit-fetch.mjs` opens a fresh context with no cookies. For authenticated audits, extend the script to load a storage state file.

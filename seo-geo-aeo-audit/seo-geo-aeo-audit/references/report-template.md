# Report Template

Use this exact structure for the audit report. Save to:
`/workspace/<sanitized-domain>-seo-geo-aeo-audit-<YYYY-MM-DD>.md`

`<sanitized-domain>` = replace `.` with `-` (e.g., `example-com`).
`<YYYY-MM-DD>` = today's date in the agent's locale.

Screenshot paths come from `manifest.json` written by `scripts/audit-fetch.mjs`. Embed them as Markdown images at the relevant section.

---

## Header

```markdown
# SEO + GEO + AEO Audit — <domain>

| Field | Value |
|-------|-------|
| Date | <YYYY-MM-DD> |
| URL audited | <url> |
| Final URL (post-redirects) | <url from response.json> |
| Auxiliary fetches | /robots.txt (status <N>), /sitemap.xml (status <N>) |
| Render mode | headless Chromium via Playwright |
| Artifact directory | `/workspace/audit/<sanitized-domain>-<YYYY-MM-DD>/` |
| Auditor | Mavis (via seo-geo-aeo-audit skill) |
```

## 1. Executive Summary

```markdown
## Executive Summary

- **Composite score**: <NN>/100
- **SEO**: <NN>/100  ·  **GEO**: <NN>/100  ·  **AEO**: <NN>/100
- **Findings**: Critical <N> · High <N> · Medium <N> · Low <N> · Info <N>

![Above the fold — desktop 1280×800](<path-from-manifest.viewportScreenshot>)

![Full page — desktop 1280×800, full scroll](<path-from-manifest.fullPageScreenshot>)

**Top 3 blockers**

1. <one-line>
2. <one-line>
3. <one-line>
```

## 2. Methodology

```markdown
## Methodology

- Fetcher: `scripts/audit-fetch.mjs` (headless Chromium via Playwright)
- URLs fetched: <list with HTTP status from response.json>
- Artifacts stored at: <artifact dir path>
- Scoring: pass = 1, warn = 0.5, fail = 0; normalized by check count
- Weighting: SEO 50% / GEO 25% / AEO 25% (adjust in the composite formula if needed)
- Evidence source: rendered HTML (`page.html`), structured extracts (`meta.json`, `structure.json`), and raw network response (`response.json`)
```

## 3. SEO Findings

```markdown
## SEO Findings

| ID | Check | Status | Severity | Evidence | Recommendation |
|----|-------|--------|----------|----------|----------------|
| SEO-01 | Page title | fail | High | `<title>Foo</title>` (12 chars) — from page.html | Lengthen to 30–60 chars; include primary keyword |
| SEO-02 | ... | pass | — | ... | — |
```

### 3.1 Redirect Chain Analysis

If `response.json.redirectAnalysis` shows any redirects, include a small sub-table and a one-paragraph interpretation. If no redirects, write "No redirects — the requested URL resolved directly with a single 200 response."

```markdown
#### Redirect chain

| Hop | URL | Status | Type | Location |
|-----|-----|--------|------|----------|
| 1 | https://example.com/old | 301 | permanent | https://example.com/new |
| 2 | https://example.com/new | 200 | final | — |

**Redirect signals**

- Redirect hops: <N> (from `redirectAnalysis.redirectHopCount`)
- All permanent: <yes/no> (from `redirectAnalysis.usesOnlyPermanent`)
- Any temporary: <yes/no> (from `redirectAnalysis.usesAnyTemporary`)
- Loop detected: <yes/no> (from `redirectAnalysis.isLoop`)
- Meta refresh: <present: yes/no> (from `redirectAnalysis.metaRefresh`)
- Canonical matches final URL: <yes/no/n/a> (from `redirectAnalysis.canonical.matchesFinal`)
- www consistency: requested `<www|non-www>` → final `<www|non-www>` (consistent: <yes/no>)
- Protocol migration: requested `<http|https>` → final `<http|https>` (changed: <yes/no>)

<One paragraph interpretation: e.g., "Two-hop chain with a 301 followed by a 200. Permanent, no loop, no meta refresh. Canonical tag is missing on the final page, so SEO equity consolidates at the final URL via the redirect alone. Add a self-referential canonical on the landing page to make the consolidation explicit.">
```

If `redirectAnalysis.isLoop === true`, lead this section with a Critical banner and stop the rest of the audit at this point — the loop prevents reliable content extraction.
```

## 4. GEO Findings

```markdown
## GEO Findings

| ID | Check | Status | Severity | Evidence | Recommendation |
|----|-------|--------|----------|----------|----------------|
| GEO-01 | Semantic structure | warn | Medium | `landmarks.main=1, article=0` — from structure.json | Wrap self-contained content blocks in `<article>` |
| GEO-02 | ... | pass | — | ... | — |
```

## 5. AEO Findings

```markdown
## AEO Findings

| ID | Check | Status | Severity | Evidence | Recommendation |
|----|-------|--------|----------|----------|----------------|
| AEO-01 | FAQ presence | fail | High | `faq.faqSectionHeuristic=false, questionCount=0` — from structure.json | Add 3–5 Q/A pairs covering common intents |
| AEO-02 | ... | pass | — | ... | — |
```

## 6. Severity Definitions

```markdown
## Severity Definitions

| Severity | Definition |
|----------|------------|
| **Critical** | Hard blocker — page cannot rank or be cited. Fix immediately. |
| **High** | Significant gap — visible impact on discoverability. Fix this sprint. |
| **Medium** | Quality issue — fix when convenient. |
| **Low** | Polish / nice-to-have. |
| **Info** | Observation, not a defect. |
```

## 7. Prioritized Action List

```markdown
## Prioritized Action List

1. [Critical] <one-line fix> — see <finding ID>
2. [High] <one-line fix> — see <finding ID>
3. [High] <one-line fix> — see <finding ID>
4. [Medium] <one-line fix> — see <finding ID>
5. ...
```

## 8. Appendix — Full Evidence (optional)

Include only when a finding needs raw context the table can't show:
- Full JSON-LD block for schema findings (from `structure.json` → `jsonLd`)
- HTTP response headers for robots.txt / sitemap.xml findings
- Full redirect chain table (from `response.json` → `redirectAnalysis.chainTable`)
- Full `redirectAnalysis` object when SEO-10 through SEO-14 produced findings
- Complete heading list from `structure.json` → `headings`

---

## Notes on writing the report

- **Never invent evidence.** Every quoted tag, text, or HTTP value must come from one of the audit artifacts (`page.html`, `meta.json`, `structure.json`, `response.json`, or the `web_fetch` results for robots/sitemap).
- **Status → severity mapping** (default; override per finding if the table says otherwise):
  - `pass` → no severity (use "—")
  - `warn` → Medium
  - `fail` → High
  - `fail` on a hard-blocker check (title, robots, sitemap, canonical, h1) → Critical
- **Empty categories**: if a category has no findings, write "No issues found" and a one-line note on why. Don't omit the section.
- **Screenshots**: embed the viewport and full-page screenshots in the Executive Summary. For findings that benefit from a specific view (e.g., "FAQ section is below the fold"), capture an extra screenshot with `playwright screenshot --wait-for-selector=...` per `references/playwright-usage.md` and embed it next to that finding.
- **Mobile screenshots**: if the user asked for mobile SEO, also embed a mobile-viewport screenshot in the Executive Summary (capture with `playwright screenshot --device="iPhone 11" --full-page`).

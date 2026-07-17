# SEO Checks

Apply these in order. For each check: record status (pass / warn / fail), severity, evidence (exact tag, text, or HTTP value), and a one-line fix.

---

## SEO-01 — Page title
- **Locate**: `<title>` element
- **Pass if**: present, length 30–60 chars, unique
- **Warn if**: length 10–30 or 60–70, or duplicates the brand suffix only
- **Fail if**: missing, <10 chars, >70 chars
- **Recommendation**: include the primary keyword near the start; brand name at the end

## SEO-02 — Meta description
- **Locate**: `<meta name="description">`
- **Pass if**: present, length 120–160 chars, unique
- **Warn if**: 70–120 or 160–200
- **Fail if**: missing, <70, >200, or duplicated across pages
- **Recommendation**: actionable summary with the primary keyword and a soft CTA

## SEO-03 — Canonical tag
- **Locate**: `<link rel="canonical">` in `<head>`
- **Pass if**: present, self-referential or pointing to a valid 200 URL
- **Warn if**: present but pointing to a different URL (verify it's intentional)
- **Fail if**: missing
- **Recommendation**: every indexable page should self-canonical unless an explicit alternate exists

## SEO-04 — robots.txt
- **Locate**: `<origin>/robots.txt`
- **Pass if**: returns 200, valid syntax, doesn't block important pages or the sitemap
- **Warn if**: present but missing `Sitemap:` directive
- **Fail if**: 4xx/5xx, or blocks `/` / the audited page
- **Recommendation**: always include `Sitemap: <url>` directive at the end

## SEO-05 — sitemap.xml
- **Locate**: `<origin>/sitemap.xml`; also check `sitemap_index.xml` if referenced
- **Pass if**: returns 200, valid XML, lists the audited URL (or its parent)
- **Warn if**: present but missing the audited URL (may indicate orphan pages)
- **Fail if**: 4xx/5xx, or completely missing
- **Recommendation**: include only canonical, indexable URLs; keep under 50k entries per file

## SEO-06 — Heading hierarchy
- **Locate**: `<h1>`–`<h6>` elements
- **Pass if**: exactly one `<h1>`, no skipped levels (h1 → h3 is bad)
- **Warn if**: multiple h1 but otherwise valid
- **Fail if**: no h1, or h1 → h4 (skipped levels)
- **Recommendation**: one descriptive h1 per page, sequential heading levels, headings reflect content

## SEO-07 — Image ALT attributes
- **Locate**: all `<img>` tags
- **Pass if**: every image has `alt` (empty alt="" is OK for decorative)
- **Warn if**: 1–2 images with missing/placeholder alt (e.g., "image1.jpg")
- **Fail if**: >2 images with missing alt
- **Recommendation**: descriptive alt text; empty alt="" for decorative images

## SEO-08 — Internal and external links
- **Locate**: all `<a href>` elements
- **Pass if**: descriptive anchor text, no broken internal links (spot-check top 5)
- **Warn if**: a few broken links or generic anchors ("click here", "read more")
- **Fail if**: many broken links, or all anchors are generic
- **Recommendation**: descriptive anchor text; flag "click here" patterns for rewrite

## SEO-09 — Structured data / schema
- **Locate**: `<script type="application/ld+json">` and microdata attributes
- **Pass if**: at least one valid schema.org type appropriate for the content (Organization, Article, Product, BreadcrumbList, etc.)
- **Warn if**: schema present but invalid (parse JSON, check `@context`, malformed nodes)
- **Fail if**: no schema on a content type that benefits from it
- **Recommendation**: use JSON-LD with `@context: https://schema.org`; validate with Google's Rich Results Test

## SEO-10 — Redirect chain length
- **Locate**: `response.json.redirectAnalysis.chainTable` and `.redirectHopCount`
- **Pass if**: 0 hops (direct 200) or 1 permanent hop
- **Warn if**: 2 hops total
- **Fail if**: 3+ hops, or any non-permanent hop in a 2-hop chain
- **Critical if**: 4+ hops
- **Recommendation**: collapse multi-hop chains to a single 301 at the edge; each hop burns crawl budget and dilutes PageRank
- **Notes**: a 0-hop result is the ideal — the requested URL resolved directly. 1 permanent hop (e.g., non-www → www) is acceptable. Anything beyond 1 hop is worth fixing.

## SEO-11 — Redirect loop
- **Locate**: `response.json.redirectAnalysis.isLoop` and `.loopEntry`
- **Pass if**: `isLoop: false` and `navError: null`
- **Critical if**: `isLoop: true` (the page can never be reached; both humans and crawlers will time out)
- **Recommendation**: trace the chain manually; usually caused by conflicting rewrite rules across proxies, CDN, and origin. Add the audit URL's `loopEntry` to the report so the user can see where the cycle starts.
- **Notes**: when a loop is detected, downstream content extraction is unreliable. The audit should still record what's known from the chain, but most other checks will be uninstantiable.

## SEO-12 — Redirect status type (permanent vs temporary)
- **Locate**: `response.json.redirectAnalysis.statusTypes` and `.usesOnlyPermanent` / `.usesAnyTemporary`
- **Pass if**: no redirects, or all redirects use a permanent status (301 / 308)
- **Warn if**: any hop uses a temporary status (302 / 303 / 307) for what is clearly a permanent move
- **Fail if**: a temporary redirect is the only redirect on a page that has existed at the new URL for >30 days
- **Recommendation**: use 301 (or 308 to preserve method) for permanent moves. 302 / 307 should be reserved for genuinely temporary redirects (A/B tests, geo-gating, maintenance pages).
- **Notes**: Google treats 302 as a soft hint and may keep indexing the old URL. For a permanent migration, 302 is a real SEO defect.

## SEO-13 — Meta refresh redirect
- **Locate**: `response.json.redirectAnalysis.metaRefresh` (and `meta.json.metaRefresh` for the raw data)
- **Pass if**: `metaRefresh.present: false`
- **Warn if**: a meta refresh exists with `delaySeconds: 0` and points to a different URL (0-second refresh is functionally a redirect but slower than HTTP)
- **Fail if**: a meta refresh with `delaySeconds >= 1` (visitors see the old page before the redirect fires; also not crawler-friendly)
- **Recommendation**: replace meta refresh with an HTTP 301 / 302 redirect at the server or CDN edge. If a meta refresh is unavoidable, keep the delay at 0 and pair it with a real HTTP redirect as a fallback.
- **Notes**: meta refreshes do pass some equity, but they are slower for users and not all crawlers handle them consistently.

## SEO-14 — Canonical vs final URL consistency
- **Locate**: `response.json.redirectAnalysis.canonical` (`.declared`, `.resolved`, `.matchesFinal`)
- **Pass if**: no canonical declared, OR `canonical.matchesFinal === true` (after normalizing trailing slash and stripping fragments)
- **Warn if**: canonical declared but does not match the final URL by hostname + path + query (trailing-slash difference only is acceptable)
- **Fail if**: canonical points to a different host, or to a URL that itself would be redirected (canonical chain)
- **Recommendation**: after any redirect, the canonical tag on the final page should self-reference the final URL. If it still canonicalizes to the pre-redirect URL, search engines will keep indexing the pre-redirect URL and ignore the redirect.
- **Notes**: this check is the most common redirect-related SEO defect — servers update the redirect rule but the page template hardcodes the old canonical.

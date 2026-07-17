# AEO Checks (Answer Engine Optimization)

AEO = optimizing for answer engines (Google featured snippets, voice search, People Also Ask, Bing Copilot, Siri, Alexa). Target the structural patterns answer engines prefer.

---

## AEO-01 — FAQ section presence
- **Pass if**: dedicated FAQ section with explicit Q/A pairs
- **Warn if**: questions are answered in prose without labeled Q/A structure
- **Fail if**: no FAQ
- **Recommendation**: minimum 3–5 question/answer pairs covering common user intents for the topic

## AEO-02 — Direct answers to common questions
- **Pass if**: each question is followed by a 40–60 word direct answer (the snippet length sweet spot)
- **Warn if**: answers are too long (>80 words) or too short (<20 words)
- **Fail if**: questions are rhetorical or answered indirectly
- **Recommendation**: answer the question in the first sentence of the response, then expand with detail

## AEO-03 — FAQ schema markup
- **Locate**: `<script type="application/ld+json">` containing `"@type": "FAQPage"`
- **Pass if**: valid FAQPage schema with all visible Q/A pairs represented
- **Warn if**: schema present but missing some pairs, or invalid JSON
- **Fail if**: FAQ section exists with no schema
- **Recommendation**: use `FAQPage` with `mainEntity` array of `Question` / `AcceptedAnswer` pairs

## AEO-04 — HowTo schema (where applicable)
- **Locate**: HowTo JSON-LD
- **Pass if**: present on genuinely step-by-step content
- **Warn if**: step-by-step content without HowTo schema
- **Fail if**: HowTo schema on content that's not actually procedural, or missing required fields
- **Recommendation**: only add HowTo when the content is genuinely step-by-step; include `step` array with `name` and `text`

## AEO-05 — Featured snippet optimization
- **Check for**: definition pattern ("X is Y..."), list pattern ("Top N X: 1. ..., 2. ..."), table pattern (Q&A in a table)
- **Pass if**: at least one of these patterns is used where it fits the content
- **Warn if**: opportunity exists but the pattern isn't used
- **Fail if**: content is wall-of-prose with no snippet-friendly patterns
- **Recommendation**: front-load a definition for "what is" queries; use numbered lists for "how to" queries; use tables for comparison queries

## AEO-06 — Concise summaries and answer formatting
- **Pass if**: TL;DR / key takeaways block, bolded direct answers, clear answer-vs-context split
- **Warn if**: summary exists but is buried or not visually distinct
- **Fail if**: no summary, no formatting hierarchy
- **Recommendation**: bold the direct-answer sentence; AEO engines prefer parsable structure with `<strong>` and clear paragraph breaks

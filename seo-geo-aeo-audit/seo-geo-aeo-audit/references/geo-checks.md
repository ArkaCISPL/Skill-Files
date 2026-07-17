# GEO Checks (Generative Engine Optimization)

GEO = making content discoverable and citable by AI / LLM systems (ChatGPT browsing, Perplexity, Gemini, Claude, etc.). These checks are judgment-heavy — read the page like an AI summarizer would.

---

## GEO-01 — AI-readable semantic structure
- **Pass if**: page uses semantic HTML5 landmarks (`<main>`, `<article>`, `<section>`, `<nav>`, `<header>`, `<footer>`, `<aside>`)
- **Warn if**: partial — only some landmarks present
- **Fail if**: page is a single `<div>` soup with no semantic elements
- **Recommendation**: replace generic `<div>` containers with semantic elements; AI summarizers chunk on landmarks

## GEO-02 — Semantic headings (descriptive, not just visual)
- **Pass if**: headings describe the topic of their section in plain language
- **Warn if**: some headings are vague ("More info", "Details", "Section 2")
- **Fail if**: headings are visual labels only ("Part 1", "Block 2", non-English)
- **Recommendation**: write headings as full statements; AI uses them as section summaries and citation anchors

## GEO-03 — FAQ section availability
- **Pass if**: page has a clearly identified FAQ section, or main content answers obvious user questions
- **Warn if**: a few implicit answers exist but no FAQ structure or labeling
- **Fail if**: no question / answer patterns at all on a content page that warrants them
- **Recommendation**: add a "Frequently Asked Questions" section near the end of long-form content; AI pulls from these for citation

## GEO-04 — Tables and lists for data
- **Pass if**: data-heavy content uses `<table>`, `<ul>`, `<ol>` instead of nested prose
- **Warn if**: a few lists present but most data is buried in paragraphs
- **Fail if**: tabular data lives in paragraphs, screenshots of tables, or CSS-grid hacks
- **Recommendation**: AI systems extract structured data far more reliably from native tables and lists; never use images of tables

## GEO-05 — Content accuracy and freshness signals
- **Pass if**: page has a visible published/updated date, author byline, and citations or sources
- **Warn if**: one of those signals is missing
- **Fail if**: no date, no author, no sources on a content page (especially YMYL topics)
- **Recommendation**: include "Last updated: YYYY-MM-DD", author name + credentials, and links to primary sources

## GEO-06 — Summarizability
- **Pass if**: first paragraph is a self-contained summary; each section has a clear topic sentence
- **Warn if**: intro is vague or sections start mid-argument without context
- **Fail if**: page opens with a hook, no TL;DR, sections start without a topic sentence
- **Recommendation**: write a 1–2 sentence "abstract" at the top of every content page — AI will quote it directly

---
name: qa-test-report
description: |
  Generate a professional QA automation test report from raw Playwright-CLI /
  browser-automation execution data. Trigger on "generate test report",
  "create QA report", "automation report", "report the test results", or after
  browser_*/playwright tool runs. Do NOT use for writing test code, running
  automation itself, or generic business / PDF reports.
---

# QA Test Report Generator

## Inputs to collect

If any of these are missing from the recent automation run, ask before generating:

- **Target** — URL under test
- **Date & time** — actual run time, or now in `Month D, YYYY` + `H:MM AM/PM TZ`
- **Browser** — `Chromium (headed)` / `Firefox` / etc. **If missing, ASK** — guessing mislabels the audit trail
- **Test steps** — each with pass/fail + one-line note
- **Findings** — counts (assets scanned, errors found) + observations
- **Banned / searched strings** (if applicable)
- **Final status** — PASS / FAIL / PARTIAL

## Procedure

1. **Pull raw execution data** from `browser_navigate`, `browser_console`, `browser_vision`, `browser_snapshot` outputs in the conversation.

2. **Reconcile contradictions.** If sources disagree (step says success, console shows error), surface the conflict in Findings — don't silently pick a side.

3. **Choose variant:**
   - **Box format** (default) — client deliverable, scheduled cron, audit log. Use canonical ═/─/✅/❌ layout. See `references/examples.md`.
   - **Plain markdown** — repo commit, ticket, Slack/email. Same sections, `**Target**:` headers.

4. **Render sections in this order:** Title → Metadata (Target / Date / Scheduled / Browser) → `TEST STEPS` → `FINDINGS` → `STRINGS SEARCHED` (only if applicable) → final `STATUS` line.

5. **Persist + deliver:** write to `reports/qa-<host>-<YYYY-MM-DD>.md` (create `reports/` if missing), then print to chat. Screenshot path goes in Test Steps row, not inline.

## Output contract

- File path: `reports/qa-<host>-<YYYY-MM-DD>.md`. Sanitize `<host>` by replacing `https://`, `http://`, `/`, `.` with `-` (e.g. `www.example.com` → `www-example-com`). Do NOT literally strip dots — yields `wwwexamplecom`.
- Status markers: ✅ pass, ❌ fail, ⚠️ warning/partial
- Sections in fixed order; omit empty sections rather than emitting blank headers
- Final STATUS line is mandatory

## Failure handling

- **Raw data missing/contradictory** → ask user. Don't guess.
- **Automation crashed mid-run** → still produce report; unrun steps = `❌ Not executed`; STATUS = `❌ FAIL`.
- **Mixed pass/fail** → STATUS = `⚠️ PARTIAL`; Findings lists both.
- **No banned strings searched** → omit `STRINGS SEARCHED` section entirely.
- **Screenshot path unknown** → write `Screenshot captured`; don't invent a filename.

## Examples

See `references/examples.md` for canonical box format + plain markdown variant.

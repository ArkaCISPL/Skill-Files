# Examples

## Example 1 — Banned-string URL scan (canonical box format)

Input: Playwright-CLI run against `https://traditionsintile.com/`. Steps: open URL, wait for network idle, extract HTML, scan 271 asset URLs (CSS/JS/images/links), search for `traditions3v.wpengine.com` & `traditions3v.wpenginepowered.com`, capture screenshot. All clear.

```
═══════════════════════════════════════════════════════════
                    AUTOMATION TEST REPORT
═══════════════════════════════════════════════════════════
Target      : https://traditionsintile.com/
Date        : June 17, 2026 (Backfill Execution)
Scheduled   : 4:00 PM IST
Browser     : Chromium (headed)
───────────────────────────────────────────────────────────
TEST STEPS:
1. Open URL → ✅ Success
2. Wait for Network Idle → ✅ Page fully loaded
3. Extract Full Rendered HTML → ✅ Captured and Scanned
4. Extract & Scan Asset URLs (CSS, JS, Images, Links) → ✅ 271 assets checked
5. Search for Banned Strings → ✅ Scanned for traditions3v.wpengine.com & traditions3v.wpenginepowered.com
6. Capture Visual Evidence → ✅ Screenshot captured
───────────────────────────────────────────────────────────
FINDINGS:
- HTML Source: No matches found.
- CSS/JS URLs: No matches found.
- Image/Asset URLs: No matches found.
- Network Traffic: No matches identified in linked assets.
- Total Assets Audited: 271

Strings searched:
- traditions3v.wpengine.com → ❌ Not Found
- traditions3v.wpenginepowered.com → ❌ Not Found
───────────────────────────────────────────────────────────
STATUS: ✅ PASS
═══════════════════════════════════════════════════════════
```

## Example 2 — Login flow test (plain markdown variant)

Input: Playwright-CLI test of login form — valid creds succeed, invalid correctly rejected, "remember me" only persists within same browser session.

```markdown
# Automation Test Report

**Target:** https://example.com/login
**Date:** 2026-06-17 18:35 IST
**Browser:** Chromium (headed)

## Test Steps
1. Navigate to /login → ✅ Success
2. Submit empty form → ✅ Correctly shows validation error
3. Submit invalid credentials → ✅ "Invalid email or password" shown
4. Submit valid credentials → ✅ Redirected to /dashboard
5. Toggle "Remember me" + re-login → ⚠️ Cookie set but session expired after browser close

## Findings
- Validation messages: 2/2 correct
- Auth redirect: working
- Session persistence: only works within same browser session

## Status
⚠️ PARTIAL
```

---
name: selenium-testng-review
description: |
  Code review for Selenium WebDriver + TestNG automation frameworks. Trigger
  on "review my test code", "check this Selenium code", "review TestNG tests",
  "code review for automation", or when a Java/Selenium file is shared for
  review. Do NOT use for running tests, writing tests from scratch, application
  code review, or non-Selenium test frameworks (Cypress/Playwright/RestAssured).
---

# Selenium TestNG Code Review

## Inputs to collect

- **Code under review** — paste or file path(s). If only a snippet, ask for the surrounding class/fixture before reviewing.
- **Project layout** — POM structure? hybrid? data-driven? Affects which rules apply.
- **Standards doc** (if any) — naming conventions, base class contract. Skip if absent; use defaults.

If the code is application code (not test/page/util code), say so and stop — wrong skill.

## Procedure

1. **Identify all files in scope.** If the user pastes one file, ask if others should be reviewed too — a real framework review needs `BaseTest` + `DriverFactory` + page objects + tests + `testng.xml` together.
2. **Identify the file type** of each — test class / page object / base class / driver factory / utility / config / listener. Use the file-type → rules matrix in `references/checklist.md` to know which categories apply.
3. **Review in dependency order** — Config → Listeners → BaseTest/DriverFactory → Utilities → Page Objects → Test classes. Reviewing the foundation first gives context for evaluating the tests that depend on it. Skip categories that don't apply to a file type — don't fabricate findings to fill quota.
4. **Scan each applicable category.** Don't skip categories even if "looks fine" — explicit confirmation prevents blind spots.
5. **Emit findings as a table** (default) or categorized list (if user asked for short form). Each finding = severity + location + issue + fix. Group by file when reviewing multiple files.
6. **End with a verdict** — `APPROVE` / `APPROVE WITH CHANGES` / `REQUEST CHANGES` / `BLOCK`.

## Output contract

- **Severity tiers:** `BLOCKER` (will break CI / corrupt state) > `MAJOR` (will flake or mask bugs) > `MINOR` (style/maintainability) > `NITPICK` (cosmetic).
- **Finding format:** `[SEVERITY] file:line — issue → suggested fix`
- **Sort order:** severity descending, then by file:line order.
- **Final verdict line is mandatory** even when zero findings.
- **No fabricated line numbers.** If uncertain about location, write `[file:?]` and quote the snippet.

## Failure handling

- **Code is not Java/Selenium/TestNG** → say so, stop. Don't review what you can't ground in the framework.
- **Snippet too small to judge** (e.g. just a method) → ask for the enclosing class.
- **Conflicting standards** (e.g. team uses Thread.sleep intentionally) → ask before flagging.
- **Mass issue volume (>20 MAJOR+)** → switch to summary mode: count per category, top 5 examples only, link to full list.

## Categories reviewed

Full checklist with code examples in `references/checklist.md`:

1. Page Object Model separation
2. Locator strategy (XPath hygiene)
3. Wait discipline (no Thread.sleep, no mixed waits)
4. TestNG annotation correctness
5. HardAssert vs SoftAssert
6. Driver lifecycle & test independence (incl. `quit()` vs `close()`)
7. Exception handling (no bare `catch (Exception)`)
8. Config externalization (no hardcoded URLs/creds)
9. Logging (no `System.out.println`)
10. Selenium 4 patterns (SeleniumManager, RelativeBy, CDP, fluent waits, `newWindow`)
11. DataProvider hygiene (parallel, scope, thread-safety)
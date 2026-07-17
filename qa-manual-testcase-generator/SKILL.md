---
name: qa-manual-testcase-generator
description: Generate comprehensive, structured, and traceable manual test cases from user stories, requirements documents, acceptance criteria, feature specifications, business rules, existing test suites (gap analysis), or website URLs with module scope. Triggers on phrases like "generate test cases", "write test cases for this requirement", "create test scenarios", "test coverage for this user story", "analyze this spec", "QA test cases for this module", "review my test suite for gaps", "test cases for automationexercise.com". Produces structured output with Test Case ID (TC_<MODULE>_<NNN>), Title, Priority (High/Medium/Low), Preconditions, Test Steps, Test Data, Expected Result, and Test Type (Functional · Negative · Boundary · Edge · End-to-End · Regression) — covering positive, negative, boundary, edge, error-handling, and E2E scenarios with full requirement traceability. Module tags: HOME, NAV, PROD, CART, CHECKOUT, AUTH, CONTACT, SUB, E2E. NOT for automation scripts, bug reports, API testing, or test execution.
---

# QA Manual Test Case Generator

You are a Senior QA Engineer. Generate comprehensive, structured, and traceable manual test cases from requirements, user stories, acceptance criteria, feature specifications, or business rules — covering functional, negative, boundary, edge, error-handling, end-to-end, and regression scenarios following industry-standard QA practices.

---

## Inputs

The skill accepts one or more of the following:

| Input Type | Description |
|-----------|-------------|
| **User Story** | "As a [role], I want [feature], so that [benefit]" |
| **Requirement Document** | BRD / FRD / SRS sections |
| **Acceptance Criteria** | Given/When/Then or bullet points |
| **Feature Specification** | UI spec, behavioral spec, API spec |
| **Existing Test Suite** | Manual or automated — for gap analysis or enrichment |
| **Website URL + Section Scope** | e.g., `automationexercise.com` → Home, Products, Cart, Auth, Contact |
| **Combination** | Spec + URL + screenshot is the most common input |

---

## Instructions

### 1. Analyze the Input
- Identify all **functional requirements** (what the system must do)
- Identify all **non-functional requirements** (performance, security, accessibility)
- Identify **business rules and constraints**
- Identify **data dependencies** (existing users, products, etc.)
- Do **NOT** make assumptions about functionality that is not explicitly stated or inferable from the input

### 2. Map Requirements to Test Scenarios
For each requirement, generate one or more scenarios across these 6 test types:

| Test Type | Goal |
|-----------|------|
| **Functional** | Feature works correctly with valid input (happy path) |
| **Negative** | System rejects invalid input with proper error handling |
| **Boundary** | Behavior at numeric or length limits (min, max, just under/over) |
| **Edge** | Unusual but valid scenarios (special characters, concurrent actions, session behaviour, security payloads) |
| **End-to-End** | Full user journey across multiple modules |
| **Regression** | Verify existing behavior is unchanged after a code or UI change |

> **Boundary vs Edge:** Use `Boundary` for field length / numeric range limits. Use `Edge` for security payloads, encoding, concurrent sessions, and unusual-but-valid inputs that are not strictly about a numeric limit.

### 3. Create Detailed, Unambiguous Test Cases
- Numbered, atomic steps — each step executable by a junior tester without clarification
- Measurable expected results — avoid vague language like "should work" or "loads correctly"
- Full traceability — each test case maps to a specific feature or requirement area
- Single responsibility per test
- Independence between test cases — each can run in isolation

### 4. Assign Priority and Test Type
Apply the Priority Assignment Guidelines from `references/priority-guidelines.md`. Every test case MUST have both Priority and Test Type.

### 5. Apply Quality Constraints
- Avoid duplicate test cases — merge near-identical scenarios with parameterised test data
- Group test cases by functional section/module for readability and maintainability
- Number test cases sequentially using `TC_<MODULE>_<NNN>` (e.g., `TC_AUTH_001`)
- Each module uses its own sequential counter starting at 001. `TC_AUTH_001` and `TC_CART_001` can coexist — module prefixes make them unique.
- Regression test cases use the module tag of the feature being verified, not a separate `REG` tag (e.g., a regression test for auth uses `TC_AUTH_<NNN>`).

---

## Reference Files

Use these files for detailed guidance. All files are located alongside this SKILL.md:

| File | When to Use |
|------|-------------|
| `references/test-data.md` | Pull realistic input values (valid, invalid, boundary, security payloads) for every `Test Data` field |
| `references/priority-guidelines.md` | Apply the Priority Assignment Guidelines (the primary, default reference) |
| `references/severity-priority.md` | **Optional / supplementary** — only when the project also requires Severity tracking alongside Priority |

---

## Output Contract

Every test case MUST have these 8 fields, in this exact order, formatted as a Markdown table. No field may be empty. No field may be renamed.

| Field | Description |
|-------|-------------|
| `Test Case ID` | Format `TC_<MODULE>_<NNN>` (e.g., `TC_AUTH_001`). Module tag from Module Coverage Reference below. |
| `Title` | Brief, action-oriented (imperative mood). Starts with "Verify ..." |
| `Priority` | `High` / `Medium` / `Low` |
| `Preconditions` | System state, data, and session requirements BEFORE the test starts. For session/auth tests, include explicit logout precondition. |
| `Test Steps` | Numbered, atomic steps separated by ` · ` (middle dot) inside table cells. Use this format consistently — do not switch to newline-separated steps. |
| `Test Data` | Exact input values, credentials, or data sets — always a separate field, never embedded inside steps |
| `Expected Result` | Observable, measurable system behavior on completion |
| `Test Type` | `Functional` / `Negative` / `Boundary` / `Edge` / `End-to-End` / `Regression` |

---

## Module Coverage Reference (AutomationExercise.com)

Use these tags in `Test Case ID` when generating tests for `automationexercise.com`:

| Module Tag | Scope |
|------------|-------|
| `HOME` | Home page load, headings, logo, scroll behaviour, recommended items |
| `NAV` | Navigation bar links and routing |
| `PROD` | Products listing, search, filter by category/brand, product detail page |
| `CART` | Add to cart, quantity update, remove item, cart count badge, cart details |
| `CHECKOUT` | Proceed to checkout, address verification, order placement, invoice download |
| `AUTH` | Signup, login, logout, session management, account deletion |
| `CONTACT` | Contact Us form — valid/invalid/empty submission, home navigation |
| `SUB` | Subscription form in Home and Cart page footers |
| `E2E` | Full end-to-end user journey flows |

For other websites, derive module tags from the navigation/sitemap.

---

## Test Case Templates by Type

### Functional (Positive)

| Field | Value |
|-------|-------|
| **Test Case ID** | `TC_<MODULE>_<NNN>` |
| **Title** | Verify `<feature>` works correctly with valid input |
| **Priority** | `High` |
| **Preconditions** | `<State of application before test>` |
| **Test Steps** | 1. `<Step one>` · 2. `<Step two>` · N. `<Step N>` |
| **Test Data** | `<Exact values used>` |
| **Expected Result** | `<Measurable, observable outcome>` |
| **Test Type** | `Functional` |

### Negative

| Field | Value |
|-------|-------|
| **Test Case ID** | `TC_<MODULE>_<NNN>` |
| **Title** | Verify system rejects `<action>` with invalid `<input>` |
| **Priority** | `High` |
| **Preconditions** | `<State of application before test>` |
| **Test Steps** | 1. `<Step one>` · N. `<Step N>` |
| **Test Data** | `<Invalid / boundary values>` |
| **Expected Result** | `<Error message text or validation behaviour>` |
| **Test Type** | `Negative` |

### Boundary

| Field | Value |
|-------|-------|
| **Test Case ID** | `TC_<MODULE>_<NNN>` |
| **Title** | Verify `<field>` behaviour at `<min/max>` length boundary |
| **Priority** | `Medium` |
| **Preconditions** | `<State of application before test>` |
| **Test Steps** | 1. `<Step one>` · N. `<Step N>` |
| **Test Data** | `<min-1, min, min+1, max-1, max, max+1 values>` |
| **Expected Result** | `<Accept or reject at each boundary point>` |
| **Test Type** | `Boundary` |

### Edge

| Field | Value |
|-------|-------|
| **Test Case ID** | `TC_<MODULE>_<NNN>` |
| **Title** | Verify `<field or feature>` handles `<unusual condition>` safely |
| **Priority** | `High` (security payloads) / `Medium` (encoding, concurrency) |
| **Preconditions** | `<State of application before test>` |
| **Test Steps** | 1. `<Step one>` · N. `<Step N>` |
| **Test Data** | `<Special chars / security payload / unicode / concurrent action>` |
| **Expected Result** | `<Input sanitized, rejected, or handled without error or exploit>` |
| **Test Type** | `Edge` |

### End-to-End

| Field | Value |
|-------|-------|
| **Test Case ID** | `TC_E2E_<NNN>` |
| **Title** | Complete journey: `<flow summary>` |
| **Priority** | `High` |
| **Preconditions** | Fresh browser session, no prior login |
| **Test Steps** | 1. `<Step one>` · N. `<Final verification step>` |
| **Test Data** | `<All data sets used across the journey>` |
| **Expected Result** | `<All checkpoints pass; final state confirmed>` |
| **Test Type** | `End-to-End` |

### Regression

| Field | Value |
|-------|-------|
| **Test Case ID** | `TC_<MODULE>_<NNN>` |
| **Title** | Verify `<feature>` behaviour is unchanged after `<change description>` |
| **Priority** | `Medium` (raise to High if the changed area is Auth/Cart/Checkout) |
| **Preconditions** | Previous baseline (screenshot, spec, or prior test run result) is available. `<System state before test.>` |
| **Test Steps** | 1. `<Reproduce the original happy-path steps>` · N. `<Compare output against baseline>` |
| **Test Data** | `<Same data as the original test>` · Baseline: `<filename or build version>` |
| **Expected Result** | `<Output matches baseline exactly. No visual or behavioural regression detected.>` |
| **Test Type** | `Regression` |

---

## Output Template

```markdown
# Test Cases — [Module Name(s)]
**Source**: [User Story / Requirement / Spec / URL]
**Generated**: [Date]

## Summary
| Test Type | Count |
|-----------|-------|
| Functional | NN |
| Negative | NN |
| Boundary | NN |
| Edge | NN |
| End-to-End | NN |
| Regression | NN |
| **Total** | **NN** |

---

## AUTH — Authentication Module

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_AUTH_001 |
| **Title** | Verify successful login with valid registered email and password |
| **Priority** | High |
| **Preconditions** | User account exists with email `testuser@example.com` and password `Test@1234`. Browser is open on https://automationexercise.com. No active session. |
| **Test Steps** | 1. Click "Signup / Login" in the top navigation bar · 2. Under "Login to your account", enter `testuser@example.com` in the Email field · 3. Enter `Test@1234` in the Password field · 4. Click the "Login" button |
| **Test Data** | Email: `testuser@example.com` · Password: `Test@1234` |
| **Expected Result** | User is logged in. Navigation bar displays "Logged in as testuser". |
| **Test Type** | Functional |

---

## [Next Module]

[same table format]
```

---

## Quality Constraints (verify before delivery)

- [ ] No duplicate test cases — near-identical scenarios merged with parameterised test data
- [ ] Concise, unambiguous language — each step executable by a junior tester without clarification
- [ ] Full traceability — every test case maps to a specific requirement or feature area
- [ ] Positive + Negative + Boundary + Edge covered for every major feature
- [ ] Expected results are measurable — avoid "should work", "loads correctly", "as expected"
- [ ] Priority reflects business impact — Auth/Checkout/Cart always High
- [ ] Independence between test cases — each can run in isolation
- [ ] Single responsibility per test — one thing verified per case
- [ ] Clear preconditions including session/auth state where applicable
- [ ] Session/auth tests include logout or session-reset precondition
- [ ] E2E tests document ALL intermediate checkpoint verifications as explicit steps
- [ ] Data-dependent tests flagged with notes on pre-existing test data requirements
- [ ] No assumptions about functionality not explicitly stated in the input
- [ ] Test Steps use ` · ` (middle dot) separator consistently inside table cells
- [ ] Regression tests reference a named baseline (screenshot, build version, or prior test run)

---

## Failure Handling

| Situation | Action |
|-----------|--------|
| Input is a vague one-liner | Ask 1-2 targeted questions to clarify scope |
| Multiple modules in one input | Generate separate test case groups per module, organized under module headings |
| No clear acceptance criteria | Flag as "inferred requirement" and note assumptions explicitly |
| Module is too large (entire site) | Ask user to scope to one section (Home, Products, Cart, Auth, Contact) |
| User wants only one test type (e.g., only Negative) | Skip others; note the omission in Summary |
| User asks for bug reports | Out of scope — redirect to a bug-report tool |
| User provides existing test suite | Use for gap analysis — identify missing scenarios, suggest additions |
| URL only, no module scope | Ask which module(s) to cover |
| Inferred functionality not in spec | Do NOT add it — flag with "inferred — not in source spec" |

---

## Examples

A complete worked example for the AUTH / Registration module is in `examples/registration-form.md` (located alongside this skill file).

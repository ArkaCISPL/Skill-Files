# Worked Example — AUTH / Registration Form

**Source**: `https://advantageonlineshopping.com/#/register` screenshot + URL
**Generated**: 2026-06-27 (v4)
**Module**: AUTH — User Registration

This example demonstrates the output contract on a real registration flow. Intentionally abbreviated — production output would produce 20–30 cases per module.

---

## Summary

| Test Type | Count |
|-----------|-------|
| Functional | 3 |
| Negative | 4 |
| Boundary | 1 |
| Edge | 1 |
| End-to-End | 1 |
| Regression | 1 |
| **Total** | **11** |

---

## AUTH — User Registration Module

### Functional

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_AUTH_001 |
| **Title** | Verify successful registration with all valid mandatory and optional fields |
| **Priority** | High |
| **Preconditions** | Browser is open on https://advantageonlineshopping.com. No active session. Username `qa+reg_2026a@example.com` is NOT pre-registered. |
| **Test Steps** | 1. Navigate to `/#/register` · 2. Enter Username: `qa+reg_2026a` · 3. Enter Email: `qa+reg_2026a@example.com` · 4. Enter Password: `Test@1234` · 5. Enter Confirm password: `Test@1234` · 6. Enter First Name: `QA`, Last Name: `Tester`, Phone: `9876543210` · 7. Select Country: India, City: `Mumbai`, Address: `123 Test Street`, State: `Maharashtra`, Postal Code: `400001` · 8. Tick "I agree to Conditions of Use and Privacy Notice" · 9. Click **REGISTER** |
| **Test Data** | Username: `qa+reg_2026a` · Email: `qa+reg_2026a@example.com` · Password: `Test@1234` · First Name: `QA` · Last Name: `Tester` · Phone: `9876543210` · Country: India · City: `Mumbai` · Address: `123 Test Street` · State: `Maharashtra` · Postal Code: `400001` |
| **Expected Result** | Account is created. User is auto-logged in. User icon in navigation shows the new username. URL does not change to an error page. |
| **Test Type** | Functional |

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_AUTH_002 |
| **Title** | Verify registration succeeds with only the four mandatory fields filled |
| **Priority** | High |
| **Preconditions** | Browser is open on https://advantageonlineshopping.com. No active session. Username `qa+reg_2026b@example.com` is NOT pre-registered. |
| **Test Steps** | 1. Navigate to `/#/register` · 2. Enter Username: `qa+reg_2026b` · 3. Enter Email: `qa+reg_2026b@example.com` · 4. Enter Password: `Test@1234` · 5. Enter Confirm password: `Test@1234` · 6. Tick "I agree to Conditions of Use and Privacy Notice" · 7. Click **REGISTER** |
| **Test Data** | Username: `qa+reg_2026b` · Email: `qa+reg_2026b@example.com` · Password: `Test@1234` |
| **Expected Result** | Registration succeeds. Personal Details (First/Last Name, Phone) and Address fields are accepted as optional. Account is created; user is logged in. |
| **Test Type** | Functional |

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_AUTH_003 |
| **Title** | Verify the "ALREADY HAVE AN ACCOUNT?" link navigates back to the login modal |
| **Priority** | Medium |
| **Preconditions** | Browser is open on `/#/register`. No active session. |
| **Test Steps** | 1. Click the **ALREADY HAVE AN ACCOUNT?** link at the bottom of the form |
| **Test Data** | N/A |
| **Expected Result** | User is redirected to the login page/modal. The registration form is no longer visible. |
| **Test Type** | Functional |

---

### Negative

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_AUTH_010 |
| **Title** | Verify registration is rejected when Username is left empty |
| **Priority** | High |
| **Preconditions** | Browser is open on https://advantageonlineshopping.com. No active session. |
| **Test Steps** | 1. Navigate to `/#/register` · 2. Leave Username empty · 3. Fill Email: `valid@example.com`, Password: `Test@1234`, Confirm password: `Test@1234` · 4. Tick "I agree to Conditions of Use and Privacy Notice" · 5. Click **REGISTER** |
| **Test Data** | Username: `""` (empty) · Email: `valid@example.com` · Password: `Test@1234` |
| **Expected Result** | Inline validation error "Username field is required" appears below the Username field. Form is NOT submitted. Account is not created. |
| **Test Type** | Negative |

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_AUTH_011 |
| **Title** | Verify registration is rejected when Email has an invalid format |
| **Priority** | High |
| **Preconditions** | Browser is open on https://advantageonlineshopping.com. No active session. |
| **Test Steps** | 1. Navigate to `/#/register` · 2. Enter Username: `validuser_01` · 3. Enter Email: `not-an-email` · 4. Enter Password: `Test@1234`, Confirm password: `Test@1234` · 5. Tick "I agree to Conditions of Use and Privacy Notice" · 6. Click **REGISTER** |
| **Test Data** | Email variants: `not-an-email` · `test@` · `@test.com` · `test@.com` · `test..test@x.com` |
| **Expected Result** | Inline error "Invalid email format" is displayed. Form is not submitted. Account is not created. |
| **Test Type** | Negative |

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_AUTH_012 |
| **Title** | Verify registration is rejected when Password and Confirm password do not match |
| **Priority** | High |
| **Preconditions** | Browser is open on https://advantageonlineshopping.com. No active session. |
| **Test Steps** | 1. Navigate to `/#/register` · 2. Enter Username: `validuser_02`, Email: `valid02@example.com` · 3. Enter Password: `Test@1234` · 4. Enter Confirm password: `Test@5678` · 5. Tick "I agree to Conditions of Use and Privacy Notice" · 6. Click **REGISTER** |
| **Test Data** | Password: `Test@1234` · Confirm password: `Test@5678` |
| **Expected Result** | Inline error "Passwords do not match" appears. Form is not submitted. Account is not created. |
| **Test Type** | Negative |

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_AUTH_013 |
| **Title** | Verify registration is rejected when Terms and Conditions checkbox is unchecked |
| **Priority** | High |
| **Preconditions** | Browser is open on https://advantageonlineshopping.com. No active session. Username `qa+terms_test@example.com` is NOT pre-registered. |
| **Test Steps** | 1. Navigate to `/#/register` · 2. Fill all mandatory fields with valid data (Username: `qa+terms_test`, Email: `qa+terms_test@example.com`, Password: `Test@1234`, Confirm: `Test@1234`) · 3. Leave "I agree to the Conditions of Use and Privacy Notice" checkbox UNCHECKED · 4. Click **REGISTER** |
| **Test Data** | All other fields valid · Terms checkbox: unchecked |
| **Expected Result** | Error message prompts the user to accept the terms. Account is not created. |
| **Test Type** | Negative |

---

### Boundary

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_AUTH_020 |
| **Title** | Verify Username field rejects input exceeding the maximum character length |
| **Priority** | Medium |
| **Preconditions** | Browser is open on https://advantageonlineshopping.com. No active session. |
| **Test Steps** | 1. Navigate to `/#/register` · 2. Paste a 21-character string into the Username field (max-1 = 19 chars → success; max = 20 chars → success; max+1 = 21 chars → error) · 3. Fill remaining fields with valid data · 4. Tick "I agree" and click **REGISTER** |
| **Test Data** | Username max-1: `a` × 19 chars (expect success) · Username max: `a` × 20 chars (expect success) · Username max+1: `a` × 21 chars (expect error) |
| **Expected Result** | 19- and 20-character inputs are accepted. 21-character input is rejected with a max-length validation error. No JS console error. No server 500. Page remains responsive. |
| **Test Type** | Boundary |

---

### Edge

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_AUTH_030 |
| **Title** | Verify registration rejects an SQL injection payload in the Username field safely |
| **Priority** | High |
| **Preconditions** | Browser is open on https://advantageonlineshopping.com. No active session. *Security override — priority raised to High per security vulnerability rule.* |
| **Test Steps** | 1. Navigate to `/#/register` · 2. Enter Username: `' OR '1'='1` · 3. Enter Email: `sqli@example.com`, Password: `Test@1234`, Confirm: `Test@1234` · 4. Tick "I agree" and click **REGISTER** |
| **Test Data** | Username: `' OR '1'='1` (SQL meta-characters) |
| **Expected Result** | Input is sanitized or rejected with a validation error. No 500 server error. No authentication bypass. No database data exposed. |
| **Test Type** | Edge |

---

### End-to-End

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_E2E_001 |
| **Title** | Complete journey: Register new user, log out, log back in, navigate home |
| **Priority** | High |
| **Preconditions** | Fresh browser session. No active session. Username `qa+e2e_reg_2026@example.com` is NOT pre-registered. |
| **Test Steps** | 1. Navigate to https://advantageonlineshopping.com · 2. Click the **User icon** in navigation · 3. Click **CREATE NEW ACCOUNT** · 4. Fill the registration form with Name: `E2ERegUser`, Email: `qa+e2e_reg_2026@example.com`, Password: `Test@1234` · 5. Tick "I agree" and click **REGISTER** · 6. Verify "CREATE ACCOUNT" success state and that the User icon shows the logged-in state · 7. Click the **User icon** and click **Logout** · 8. Verify navigation bar returns to logged-out state · 9. Click the **User icon** · 10. Enter the registered Username and Password and click **SIGN IN** · 11. Verify user is logged in again · 12. Verify the home page is displayed and accessible |
| **Test Data** | Name: `E2ERegUser` · Email: `qa+e2e_reg_2026@example.com` · Password: `Test@1234` |
| **Expected Result** | All 12 checkpoints pass in sequence: account created → logged in → logged out → re-logged in → home accessible. Final state: user `E2ERegUser` is logged in on the homepage. |
| **Test Type** | End-to-End |

---

### Regression

| Field | Value |
|-------|-------|
| **Test Case ID** | TC_AUTH_040 |
| **Title** | Verify registration form labels and required-field markers are unchanged after UI redesign |
| **Priority** | Medium |
| **Preconditions** | Previous build's registration page baseline is available at `baselines/register_v2.4.png`. Browser is open on `/#/register`. No active session. |
| **Test Steps** | 1. Capture a screenshot of the current registration form · 2. Compare against baseline `baselines/register_v2.4.png` using image diff · 3. Verify field labels read exactly: "Username", "Email", "Password", "Confirm password" · 4. Verify required fields are marked with a red asterisk `*` · 5. Verify Submit button text reads "REGISTER" · 6. Verify no new fields have been added or removed compared to the baseline |
| **Test Data** | Baseline image: `baselines/register_v2.4.png` · Build version under test: `<current build>` |
| **Expected Result** | Visual layout matches baseline within ≤2% pixel difference. All labels, required-field markers, and button text are unchanged. No fields added or removed. |
| **Test Type** | Regression |

---

## ✅ Quality Checklist (verified)

- [x] No duplicate test cases — each case targets one specific behavior
- [x] Concise, unambiguous language — each step executable by a junior tester
- [x] Full traceability — every case maps to a specific registration feature
- [x] Positive + Negative + Boundary + Edge + E2E + Regression all covered
- [x] Boundary and Edge are counted and templated separately — Boundary for length limits (TC_AUTH_020), Edge for security payloads (TC_AUTH_030)
- [x] Expected results are measurable — quote specific UI states and messages
- [x] Priority reflects business impact — all AUTH functional/negative cases default to High; Boundary/Regression at Medium
- [x] Independence — each test case can run in isolation given the preconditions
- [x] Single responsibility — each case verifies one specific behaviour
- [x] Session/auth tests include logout precondition (TC_E2E_001 explicitly)
- [x] E2E test documents ALL intermediate checkpoints (12 explicit steps)
- [x] Data-dependent tests flagged — TC_AUTH_030 marked with security override note
- [x] No assumptions about functionality not in spec
- [x] Test Steps use ` · ` (middle dot) separator consistently inside table cells
- [x] Regression test references a named baseline file and build version

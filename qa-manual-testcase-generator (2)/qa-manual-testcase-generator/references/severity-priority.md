# Severity & Priority Rubric (Supplementary Reference)

> **Note:** The default output of this skill uses **Priority only** (High / Medium / Low). This file is an **optional supplementary reference** for teams that want to also track Severity alongside Priority. Use it only when the project explicitly requires both dimensions.

---

## Severity Levels

| Level | Definition | Examples |
|-------|-----------|----------|
| **Critical** | System crash, data loss/corruption, security breach, blocks ALL users, no workaround | Login completely broken; SQL injection drops table; payment charged twice |
| **High** | Major feature fully broken, no workaround, blocks many users, business impact | Cannot register; checkout fails; search returns no results |
| **Medium** | Major feature partially broken, workaround exists, some users affected | Email validation accepts invalid format; password reset has 24h delay |
| **Low** | Minor UI issue, cosmetic, single-user scenario, rare edge case | Typo in label; alignment off by 2px on one page; tooltip cuts off |

## Priority Levels

| Level | Definition | SLA Target |
|-------|-----------|------------|
| **P1** | Fix immediately | Within 24 hours |
| **P2** | Fix in current sprint | Within 1 week |
| **P3** | Fix in next sprint | Within 2–4 weeks |
| **P4** | Fix when convenient | Backlog |

---

## Severity vs Priority — They Are NOT the Same

Severity = impact if bug exists.
Priority = fix urgency.

They are **independent** dimensions. Document WHY when they differ.

### Decision Matrix

| Scenario | Severity | Priority |
|----------|----------|----------|
| Crash on login page (no one can log in) | Critical | P1 |
| Login fails only on Safari iOS | High | P2 |
| "Forgot password" email takes 1 hour | Medium | P3 |
| Typo in legal text on footer | Low | P4 |
| Admin panel broken (1 internal user) | Critical | P4 |
| Banner typo on landing page | Low | P2 |
| Payment works but receipt has wrong date | High | P1 |
| Color contrast fails WCAG AA on one button | Low | P3 |

> Note the inversions in rows 5 and 6 — Severity and Priority are NOT the same axis.

---

## Mapping Severity to Test Cases

When generating test cases, assign Severity & Priority based on what a BUG in this area would mean:

| Test Category | Default Severity | Default Priority |
|---------------|------------------|------------------|
| Login/Auth broken | Critical | P1 |
| Payment/Transaction broken | Critical | P1 |
| Core feature with no workaround | High | P2 |
| Validation messages wrong | Medium | P2 |
| Optional feature partially broken | Medium | P3 |
| Cosmetic UI issue | Low | P4 |
| Edge case under extreme load | Low | P3 |

Adjust per actual scenario — these are starting points, not hard rules.

---

## When to Use This File

✅ Use Severity + Priority when:
- Your org's bug tracker requires both fields (e.g., JIRA with custom severity field)
- You're running a hybrid QA process (manual + automation with shared defect log)
- Project requires compliance-grade defect classification (regulated industries)

❌ Skip this file when:
- The default Priority-only output is sufficient
- You're doing exploratory testing where formal severity isn't tracked
- The team uses Priority as the sole defect triage signal

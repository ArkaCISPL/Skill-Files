# Priority Assignment Guidelines

This skill uses **Priority only** (no Severity field). Priority reflects business impact — how urgently a defect in this area must be fixed.

## Priority Levels

| Level | Definition | Example Areas |
|-------|-----------|---------------|
| **High** | Feature failure directly impacts revenue, security, or blocks core user flows | Login, Registration, Checkout, Cart, Payment, Auth bypass, data loss |
| **Medium** | Feature partially broken, has workaround, affects discoverability or engagement | Search, Filter, Navigation, Subscription, Contact form |
| **Low** | Cosmetic, visual, no functional impact | UI alignment, typos, scroll behaviour, hover effects |

---

## Default Priority by Feature Area

| Feature Area | Default Priority |
|--------------|------------------|
| Login / Registration / Auth | **High** |
| Checkout / Order Placement | **High** |
| Cart Operations | **High** |
| Payment / Invoice | **High** |
| Product Search & Filter | Medium |
| Navigation & Routing | Medium |
| Subscription Form | Medium |
| Contact Us Form | Medium |
| UI / Scroll / Visual Elements | Low |
| Brand / Category Filter | Low |

---

## Override Rules

Document the deviation in the test case when applying an override:

| Scenario | Override | Reason |
|----------|----------|--------|
| Security vulnerability (auth bypass, XSS, SQL injection, IDOR) | High | Direct exploit risk |
| Data loss (lost cart, lost form input, lost account) | High | User trust impact |
| Cosmetic / typo / visual glitch on landing page | Low | No functional impact |
| Performance degradation on rare path | Medium | Limited user impact |
| Accessibility violation on a low-traffic page | Medium | Compliance risk |

---

## Decision Examples

| Test Case | Priority | Reasoning |
|-----------|----------|-----------|
| Login with valid credentials | High | Auth flow, default High |
| Add to cart with valid product | High | Cart operation, default High |
| Search returns no results for valid query | Medium | Search & filter, default Medium |
| Footer link color mismatch | Low | UI/Visual, default Low |
| Forgot password reveals user enumeration | High | Override — security vulnerability |
| Empty cart shows wrong icon | Low | UI issue, default Low |

---

## Anti-Patterns to Avoid

- ❌ Assigning High to everything (defeats prioritization)
- ❌ Using Priority to express test complexity instead of business impact
- ❌ Skipping priority on "obvious" cases (every test case needs one)
- ❌ Documenting priority without justification when overriding the default

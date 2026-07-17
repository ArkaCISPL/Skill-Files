# Test Data Pools

Test Data must appear as a **separate `Test Data` field** in every test case — never embedded in steps.

Use realistic, internationally diverse test data. Never use placeholders like `test1`, `abc`, `123`.

## Valid Data — Names

| Region | First Name | Last Name |
|--------|-----------|-----------|
| English | John, Jane, Michael, Sarah, David | Doe, Smith, Johnson, Brown, Wilson |
| Indian | Priya, Arjun, Anjali, Rahul, Aisha | Sharma, Patel, Kumar, Khan, Mondal |
| Hispanic | María, José, Carlos, Ana | García, Rodríguez, López, Hernández |
| East Asian | Wei, Lin, Yuki, Min-jun | Zhang, Wang, Tanaka, Kim, Park |
| Middle Eastern | Muhammad, Fatima, Omar, Layla | Al-Saud, Hassan, Ibrahim |

## Valid Data — Email

| Type | Example |
|------|---------|
| Standard | `john.doe@example.com` |
| With tag | `test.user+tag@subdomain.example.co.uk` |
| Numeric | `user2026@example.org` |
| Underscore | `jane_smith@example.net` |

For automationexercise.com auth flows, use an email that is **NOT** pre-registered (e.g., `qa+<timestamp>@example.com`).

## Valid Data — Password

| Strength | Example |
|----------|---------|
| Medium | `Test@1234` |
| Strong | `P@ssw0rd!2026` |
| Very Strong | `C0mpl3x!Pwd#Z9` |

## Valid Data — Phone

| Region | Format | Example |
|--------|--------|---------|
| India | 10 digits | `9876543210` |
| US | +1 + area + number | `+1-555-123-4567` |
| UK | +44 + number | `+44 7700 900123` |
| Intl generic | E.164 | `+14155552671` |

## Valid Data — Address

| Field | Example |
|-------|---------|
| Street | `123 Main Street`, `Apt 4B, Marine Drive` |
| City | `Mumbai`, `London`, `New York`, `Singapore` |
| State/Province | `Maharashtra`, `California`, `Ontario` |
| Postal Code | `400001`, `90210`, `SW1A 1AA`, `M5V 3A8` |

## Valid Data — Payment

| Field | Example |
|-------|---------|
| Card Name | `John Doe` |
| Card Number | `4111111111111111` (test Visa) |
| CVC | `123` |
| Expiry | `12/2030` |

## Invalid Data — by Type

| Type | Sample Value | Use For |
|------|--------------|---------|
| Empty | `""` | Required-field tests |
| Whitespace only | `"   "` | Required-field tests |
| Leading/trailing space | `"  john  "` | Trim/normalize tests |
| Too short | `pwd` (3 chars) | Min-length boundary |
| Too long | 500+ char string | Max-length boundary |
| Special chars | `<>'"&;(){}[]` | Input sanitization |
| SQL injection | `' OR '1'='1`, `admin'--`, `'; DROP TABLE users;--` | Security tests |
| XSS | `<script>alert('XSS')</script>`, `<img src=x onerror=alert(1)>` | Security tests |
| HTML injection | `<b>bold</b>`, `<a href="evil.com">click</a>` | Security tests |
| Path traversal | `../../etc/passwd`, `..\\windows\\system32` | Security tests |
| Unicode/emoji | `🚀🔥💯`, `ñéøü` | Encoding tests |
| Numbers in name field | `12345`, `John123` | Type validation |
| Negative numbers | `-100`, `-0.99` | Numeric field validation |
| Date in past/future | `01/01/1900`, `12/31/2999` | Date boundary |
| Invalid email format | `test@`, `@test.com`, `test@.com`, `test..test@x.com` | Email format |

## Boundary Value Templates

For any field with min/max length or numeric range, generate all 6 boundary values:

```
min-1:  [boundary-1]   → expect error
min:    [boundary]     → expect success
min+1:  [boundary+1]   → expect success
max-1:  [boundary-1]   → expect success
max:    [boundary]     → expect success
max+1:  [boundary+1]   → expect error
```

Common boundaries:
- Username: min 3, max 20
- Password: min 8, max 64
- Email: max 254
- Phone: exactly 10 (India) / 10–15 (intl)
- Postal Code: 5–10 chars
- Name fields: max 50
- Address: max 100
- Card Number: exactly 16

---

## Data-Dependent Test Flags

When a test case requires **pre-existing data** (e.g., "email already registered"), note it explicitly in the Preconditions:

> *"Requires pre-existing account: `existing.user@example.com` with password `OldP@ss1`. Create via API or run TC_AUTH_001 first."*

This makes the test reproducible without ambiguity.

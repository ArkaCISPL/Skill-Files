# Selenium TestNG Review Checklist

Use this when scanning code. Each category has: what to check, why, and a code example.

---

## File-type → applicable rules matrix

Don't apply every category to every file. A page object has no `assertAll()` to check. A config file has no waits.

| Category | Test | Page Obj | BaseTest | DriverFactory | Utility | Config | Listener | testng.xml | pom.xml |
|---|---|---|---|---|---|---|---|---|---|
| 1 POM | ✓ | ✓ | | | | | | | |
| 2 Locator strategy | | ✓ | | | | | | | |
| 3 Wait discipline | ✓ | ✓ | | ✓ | ✓ | | | | |
| 4 TestNG annotations | ✓ | | ✓ | | | | ✓ | | |
| 5 HardAssert vs SoftAssert | ✓ | | | | | | | | |
| 6 Driver lifecycle | | | ✓ | ✓ | | | | | |
| 7 Exception handling | ✓ | ✓ | ✓ | ✓ | ✓ | | ✓ | | |
| 8 Config externalization | ✓ | | ✓ | ✓ | | ✓ | | | |
| 9 Logging | ✓ | ✓ | ✓ | ✓ | ✓ | | ✓ | | |
| 10 Selenium 4 patterns | ✓ | ✓ | | ✓ | ✓ | | | | |
| 11 DataProvider hygiene | ✓ | | | | | | | | |
| 12 Screenshot on failure | | | ✓ | | ✓ | | ✓ | | |
| 13 Retry / flaky handling | | | ✓ | | | | ✓ | ✓ | |
| 14 Test naming conventions | ✓ | ✓ | | | | | | | |
| 15 testng.xml config | | | | | | | | ✓ | |
| 16 Maven Surefire/Failsafe | | | | | | | | | ✓ |
| 17 Reporting integration | | | | | | | ✓ | | ✓ |

## Multi-file review order

When reviewing a full framework (typical PR scope), go in dependency order so each file is judged against the foundation already reviewed:

1. **`pom.xml`** — dependencies, surefire/failsafe plugin configuration
2. **`testng.xml`** — what tests run, in what order, with what parameters
3. **`*.properties` / config files** — what env-specific values exist
4. **Listeners** — `ITestListener`, `IReporter`, retry analyzers
5. **`BaseTest`** — driver setup, teardown, common fixtures
6. **`DriverFactory`** — browser instantiation, options
7. **Utilities** — wait helpers, screenshot, config readers
8. **Page Objects** — locators + actions
9. **Test classes** — orchestration

Rationale: a test using `BaseTest.driver` can only be judged once you've seen `BaseTest` declare it. Reviewing tests first produces findings that get re-judged (and contradicted) when the base is finally seen.

---

## 1. Page Object Model (POM) separation

**Check:** Locators (`@FindBy`, `By.xpath(...)`) live in page classes. Test classes call page methods, not locators directly.

**Why:** Test code reading `driver.findElement(...)` instead of `loginPage.usernameField()` means locator changes break tests instead of just pages.

```java
// ❌ MAJOR — locator in test class
@Test
public void testLogin() {
    driver.findElement(By.id("user")).sendKeys("admin");
    driver.findElement(By.id("pass")).click();
}

// ✅ Fix — page method
@Test
public void testLogin() {
    loginPage.enterUsername("admin");
    loginPage.clickLogin();
}
```

---

## 2. Locator strategy

**Check:** Prefer `id`, `name`, `data-testid`, `css` over XPath. Never absolute XPath (`/html/body/div[3]/...`). Dynamic XPath with full text match is acceptable for unique elements.

**Why:** Absolute XPath breaks on every layout change. Full-text XPath (`//*[text()='Submit']`) is fragile when copy changes.

```java
// ❌ MAJOR — absolute XPath
By.xpath("/html/body/div[2]/div/form/input[3]")

// ❌ MINOR — full-text XPath
By.xpath("//button[text()='Submit Order Now']")

// ✅ id / css / data-testid
By.id("submit-order")
By.cssSelector("[data-testid='submit-order']")
```

---

## 3. Wait discipline

**Check:** Use `WebDriverWait` + `ExpectedConditions`. Never `Thread.sleep`. Never mix implicit + explicit waits on the same driver instance.

**Why:** `Thread.sleep` makes tests slow and still flaky. Mixed waits cause unpredictable timeouts (implicit wait makes explicit waits fire late).

```java
// ❌ BLOCKER — Thread.sleep in test
Thread.sleep(3000);
driver.findElement(By.id("results")).click();

// ❌ MAJOR — implicit + explicit on same driver
driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
new WebDriverWait(driver, Duration.ofSeconds(5)).until(...);

// ✅ explicit only
new WebDriverWait(driver, Duration.ofSeconds(10))
    .until(ExpectedConditions.elementToBeClickable(By.id("results")))
    .click();
```

---

## 4. TestNG annotation correctness

**Check:**
- `@BeforeMethod` for per-test driver setup; `@BeforeClass` only for shared read-only resources.
- `priority` only when order is genuinely required (usually an anti-pattern — flag as MINOR).
- `dependsOnMethods` only for true dependencies (login before profile) — flag data dependencies as MAJOR.
- `groups` for cross-cutting categorization (smoke, regression).
- `enabled = false` instead of commenting out tests.

**Why:** Order-coupled tests hide bugs and break in parallel. Commented-out tests rot.

---

## 5. HardAssert vs SoftAssert

**Check:** Use `SoftAssert` when one test method has multiple independent assertions and you want all to run. Use `Assert` (hard) for preconditions and the primary assertion. Always call `softAssert.assertAll()` at the end.

**Why:** HardAssert stops on first failure → you only see one bug per run. SoftAssert without `assertAll()` silently passes.

```java
// ❌ MAJOR — soft assert without assertAll
SoftAssert soft = new SoftAssert();
soft.assertEquals(a, b);
soft.assertEquals(c, d);
// missing soft.assertAll() — false PASS

// ✅
SoftAssert soft = new SoftAssert();
soft.assertEquals(a, b);
soft.assertEquals(c, d);
soft.assertAll();
```

---

## 6. Driver lifecycle & test independence

**Check:**
- Driver created in `@BeforeMethod` (or `@BeforeClass` + thread-local) and killed in matching `@AfterMethod`/`@AfterClass`.
- No static `WebDriver` field shared across tests.
- No shared mutable state between tests (lists, maps) — each test sets up its own data.
- `driver.quit()` vs `driver.close()`: `close()` closes just the current window but **keeps the WebDriver session alive**. `quit()` closes all windows **and** ends the session. In `@AfterMethod`/`@AfterClass`, use `quit()` unless the test is intentionally leaving the session open.

**Why:** Static driver survives across tests → state leaks cause phantom failures in unrelated tests. `close()` in teardown leaks the session — Chrome accumulates zombie chromedriver processes, holding the port.

```java
// ❌ BLOCKER — static driver
public class BaseTest {
    public static WebDriver driver; // leaks across tests
}

// ❌ MAJOR — close() in @AfterMethod leaves session alive
@AfterMethod
public void tearDown() { driver.close(); }

// ✅ thread-local or per-method, always quit()
public class BaseTest {
    protected WebDriver driver;

    @BeforeMethod
    public void setUp() { driver = new ChromeDriver(); }

    @AfterMethod
    public void tearDown() { driver.quit(); }
}
```

---

## 7. Exception handling

**Check:**
- No bare `catch (Exception e)` or `catch (Throwable t)`.
- No empty catch blocks (`catch (Exception e) {}`).
- No `throw e` after catching — either handle or propagate.
- Tests should not catch assertions and re-throw.

**Why:** Swallowed exceptions mask real failures. Generic catches hide `NullPointerException`, `TimeoutException`, etc. that point to specific bugs.

```java
// ❌ BLOCKER — empty catch
try { loginPage.clickLogin(); }
catch (Exception e) { /* ignore */ }

// ❌ MAJOR — generic catch
try { ... } catch (Exception e) { log.error("failed", e); }

// ✅ specific
try { ... } catch (TimeoutException e) {
    Assert.fail("Login button never became clickable: " + e.getMessage());
}
```

---

## 8. Config externalization

**Check:** URLs, credentials, browser name, environment, timeouts come from `config.properties` / env vars / TestNG parameters — never hardcoded in source.

**Why:** Hardcoded URLs mean code change per environment. Hardcoded credentials leak via git history.

```java
// ❌ MAJOR — hardcoded
driver.get("https://staging.example.com");
driver.findElement(By.id("user")).sendKeys("admin");

// ✅ externalized
driver.get(Config.get("base.url"));
loginPage.enterUsername(Config.get("test.user"));
```

---

## 9. Logging

**Check:** Use Log4j / SLF4j / TestNG reporter. No `System.out.println` for diagnostics. Stack traces logged at `ERROR`, not `printStackTrace()`.

**Why:** `System.out` doesn't survive CI log rotation. `printStackTrace()` to stderr is invisible in many CI pipelines.

```java
// ❌ MINOR — System.out
System.out.println("Clicking login button");

// ✅
log.info("Clicking login button");
```

---

## 10. Selenium 4 patterns

**Check:**
- **SeleniumManager** — Selenium 4.6+ auto-manages driver binaries. Flag `WebDriverManager` (Bonigarcia) as **MAJOR** if Selenium 4.6+ is in use; it's redundant and adds a dependency.
- **Relative locators** — `withTagName(...).below(...)`, `above()`, `near()`, `toLeftOf()`, `toRightOf()`. Prefer over brittle XPaths for spatially-related elements.
- **CDP usage** — `((ChromeDriver)driver).getDevTools()` for network throttling, request mocking, console capture. Common in modern frameworks; flag missing teardown as MAJOR.
- **Fluent waits** — Selenium 4 `wait.until(...)` returns the resolved element directly (no more cast or re-find). Verify no `wait.until(ExpectedConditions...)` followed by a redundant `driver.findElement(...)`.
- **`newWindow(WindowType)`** — `driver.switchTo().newWindow(WindowType.TAB)`. Flag `driver.findElement(By.cssSelector("[onclick*='window.open']")).click()` as a brittle workaround.
- **Duration API** — timeouts use `Duration.ofSeconds(10)`, not the deprecated `10, TimeUnit.SECONDS` overload.
- **Chrome options** — `ChromeOptions` is preferred over the deprecated `DesiredCapabilities` for Chrome.

**Why:** Selenium 4 changed ~30% of the API surface. Code written against 3.x patterns still compiles but misses out on safety, parallelism, and maintenance wins.

```java
// ❌ MAJOR — WebDriverManager in Selenium 4.6+ project
WebDriverManager.chromedriver().setup();
WebDriver driver = new ChromeDriver();

// ❌ MINOR — TimeUnit API (deprecated in Selenium 4)
driver.manage().timeouts().implicitlyWait(10, TimeUnit.SECONDS);

// ❌ MAJOR — brittle workaround for new tab
driver.findElement(By.cssSelector("a[target='_blank']")).click();
ArrayList<String> tabs = new ArrayList<>(driver.getWindowHandles());
driver.switchTo().window(tabs.get(1));

// ✅ Selenium 4 idioms
WebDriver driver = new ChromeDriver();              // SeleniumManager handles binary
driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
driver.switchTo().newWindow(WindowType.TAB);        // opens + switches in one call
WebElement pwd = driver.findElement(withTagName("input").below(usernameField)); // RelativeBy
```

---

## 11. DataProvider hygiene

**Check:**
- Return type is `Object[][]` (eager) or `Iterator<Object[]>` (lazy — preferred for large data or parallel).
- `name` attribute on `@DataProvider` matches the `dataProvider` reference in `@Test`.
- `dataProviderClass` is set when the provider lives in a different class.
- `parallel = true` only when rows are independent AND thread-safe; default is `false`.
- Data is immutable — provider must not return references to mutable shared state.
- No external side effects (no DB writes, no file mutations) inside the provider — it runs once per row at test setup time.

**Why:** Wrong DataProvider usage causes flaky parallel runs, hidden state coupling, and silent data leakage between tests.

```java
// ❌ MAJOR — parallel + mutable shared list
@DataProvider(parallel = true)
public Object[][] users() {
    return new Object[][] { { sharedUserList.get(0) } };  // race condition
}

// ❌ MINOR — provider in another class without dataProviderClass
@Test(dataProvider = "users", dataProviderClass = UserData.class)
public void testLogin(String user) { ... }  // missing class ref

// ✅ thread-safe, lazy, properly referenced
@DataProvider(name = "validUsers", parallel = false)
public Iterator<Object[]> validUsers() {
    return List.of(
        new Object[] { "alice", "pass1" },
        new Object[] { "bob",   "pass2" }
    ).iterator();
}
```

---

## 12. Screenshot & evidence on failure

**Check:**
- Screenshot is captured automatically in `@AfterMethod` or via `ITestListener.onTestFailure()`.
- Screenshot file name includes test name + timestamp to avoid overwrites.
- Screenshot path is logged or attached to the test report.
- No manual `try-catch` screenshot logic scattered across test methods — centralize in teardown or listener.

**Why:** Without auto-capture, CI failures are un-debuggable. Developers have to reproduce failures locally. Duplicate screenshot logic across tests violates DRY and is easily forgotten in new tests.

```java
// ❌ MAJOR — screenshot logic inside each test method
@Test
public void testLogin() {
    try {
        loginPage.login("admin", "pass");
    } catch (Exception e) {
        File src = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
        FileUtils.copyFile(src, new File("screenshot.png"));
        throw e;
    }
}

// ❌ MAJOR — no timestamp, overwrites previous screenshots
FileUtils.copyFile(src, new File("failure.png"));

// ✅ centralized in listener
public class ScreenshotListener implements ITestListener {
    @Override
    public void onTestFailure(ITestResult result) {
        WebDriver driver = ((BaseTest) result.getInstance()).getDriver();
        File src = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
        String name = result.getName() + "_" + System.currentTimeMillis() + ".png";
        FileUtils.copyFile(src, new File("screenshots/" + name));
        log.error("Screenshot saved: {}", name);
    }
}
```

---

## 13. Retry & flaky test handling

**Check:**
- `IRetryAnalyzer` implementation exists for known-flaky tests (network-dependent, third-party APIs).
- Max retry count is capped (2–3 max). Unlimited retries mask real failures.
- Retry is applied selectively via `retryAnalyzer` attribute on `@Test`, not globally (unless the team has explicitly decided otherwise).
- Retried tests are logged with retry count so flaky patterns are visible in reports.
- No retry on assertion failures — only on infrastructure exceptions (`TimeoutException`, `WebDriverException`).

**Why:** Flaky tests erode team confidence in the suite. Unbounded retries hide real bugs and inflate CI time. Retrying assertion failures means retrying genuinely broken functionality.

```java
// ❌ MAJOR — unlimited retries
public class RetryAnalyzer implements IRetryAnalyzer {
    private int count = 0;
    @Override
    public boolean retry(ITestResult result) {
        return true; // retries forever
    }
}

// ❌ MAJOR — retry on assertion failure
@Override
public boolean retry(ITestResult result) {
    if (count < 3) { count++; return true; } // retries even AssertionError
    return false;
}

// ✅ capped retries, skip assertion failures
public class RetryAnalyzer implements IRetryAnalyzer {
    private int count = 0;
    private static final int MAX_RETRY = 2;

    @Override
    public boolean retry(ITestResult result) {
        Throwable cause = result.getThrowable();
        if (cause instanceof AssertionError) return false; // don't retry real failures
        if (count < MAX_RETRY) {
            count++;
            log.warn("Retrying {} — attempt {}/{}", result.getName(), count, MAX_RETRY);
            return true;
        }
        return false;
    }
}
```

---

## 14. Test naming conventions

**Check:**
- Test method names describe **behavior**, not implementation: `should_<expected>_when_<condition>` or `given_<state>_when_<action>_then_<outcome>`.
- No generic names: `test1()`, `testLogin()`, `verifyPage()`.
- Page object method names describe **user actions**: `enterUsername()`, `clickSubmit()`, not `setField1()`, `btn1Click()`.
- Class names reflect the feature under test: `LoginPageTest`, `CheckoutFlowTest`, not `TestClass1`.

**Why:** Descriptive names make test reports self-documenting. When `shouldShowErrorMessage_whenInvalidCredentials` fails in CI, the developer knows the issue without reading the test body. Generic names force reading source code.

```java
// ❌ MINOR — generic names
public class TestOne {
    @Test
    public void testLogin() { ... }
    @Test
    public void test2() { ... }
}

// ✅ behavior-descriptive
public class LoginPageTest {
    @Test
    public void shouldRedirectToDashboard_whenValidCredentials() { ... }
    @Test
    public void shouldShowError_whenEmptyPassword() { ... }
}
```

---

## 15. testng.xml configuration

**Check:**
- `parallel` attribute is set appropriately: `methods` (most common), `tests`, `classes`, or `none`.
- `thread-count` matches CI machine capacity (rule of thumb: CPU cores × 2 for UI tests).
- Listeners are registered via `<listeners>` block, not hardcoded `@Listeners` annotation on test classes.
- `<groups>` are used to separate `smoke`, `regression`, `sanity` runs.
- Parameters (`<parameter name="browser" value="chrome"/>`) externalize browser/env selection.
- No hardcoded test class paths that will break on refactoring — prefer `<package>` over `<class>` when possible.
- Suite name and test names are descriptive for report readability.

**Why:** `testng.xml` is the CI entry point. Misconfigured parallelism causes flaky failures. Missing groups mean you can't run smoke vs full regression selectively. Hardcoded class paths break when packages change.

```xml
<!-- ❌ MAJOR — no parallel config, hardcoded class, no groups -->
<suite name="Suite">
    <test name="Test">
        <classes>
            <class name="com.test.TestOne"/>
        </classes>
    </test>
</suite>

<!-- ✅ parallel, parameterized, grouped, listener-registered -->
<suite name="Regression Suite" parallel="methods" thread-count="4">
    <listeners>
        <listener class-name="com.listeners.ScreenshotListener"/>
        <listener class-name="com.listeners.RetryListener"/>
    </listeners>
    <parameter name="browser" value="chrome"/>
    <test name="Smoke Tests">
        <groups>
            <run><include name="smoke"/></run>
        </groups>
        <packages>
            <package name="com.tests.*"/>
        </packages>
    </test>
</suite>
```

---

## 16. Maven Surefire / Failsafe plugin

**Check:**
- `maven-surefire-plugin` is configured with `suiteXmlFiles` pointing to `testng.xml`.
- Plugin version is recent (3.x+) — older versions have TestNG compatibility issues.
- `forkCount` and `reuseForks` are set appropriately for parallel execution.
- `argLine` includes JVM args needed for Selenium (e.g., `--add-opens` for Java 16+).
- `maven-failsafe-plugin` is used for integration tests (classes named `*IT.java`) instead of surefire.
- Dependencies declare correct `scope` — `testng` and `selenium-java` should be `<scope>test</scope>` if only used in tests.

**Why:** Wrong surefire config is the #1 reason "tests pass locally but fail in CI." Missing JVM args cause reflection errors on modern Java. Wrong dependency scopes bloat the production artifact.

```xml
<!-- ❌ MAJOR — no suiteXmlFiles, tests won't run via mvn test -->
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-surefire-plugin</artifactId>
</plugin>

<!-- ✅ properly configured -->
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-surefire-plugin</artifactId>
    <version>3.2.5</version>
    <configuration>
        <suiteXmlFiles>
            <suiteXmlFile>testng.xml</suiteXmlFile>
        </suiteXmlFiles>
        <argLine>--add-opens java.base/java.lang=ALL-UNNAMED</argLine>
    </configuration>
</plugin>
```

---

## 17. Reporting integration

**Check:**
- A reporting library is integrated (Extent Reports, Allure, or TestNG default HTML reporter).
- Report listener is registered in `testng.xml` `<listeners>` block (not only via `@Listeners`).
- Report captures: test name, status, duration, failure message, screenshot path.
- Reports are generated to a consistent output directory (e.g., `target/reports/`, `test-output/`).
- Report generation does not swallow exceptions — if reporting fails, the test failure must still propagate.

**Why:** CI pipelines need machine-readable and human-readable reports. Default TestNG output is bare-minimum. Without proper reporting, teams resort to reading raw console logs.

```java
// ❌ MAJOR — report listener swallows exception
@Override
public void onTestFailure(ITestResult result) {
    try {
        ExtentReports.log(result);
    } catch (Exception e) {
        // silently ignored — test appears to pass in report
    }
}

// ✅ report listener propagates errors
@Override
public void onTestFailure(ITestResult result) {
    try {
        extentTest.fail(result.getThrowable());
        String screenshotPath = captureScreenshot(result);
        extentTest.addScreenCaptureFromPath(screenshotPath);
    } catch (IOException e) {
        log.error("Failed to attach screenshot to report", e);
        // don't swallow — the original test failure is still recorded by TestNG
    }
}
```

---

## Quick verdict guide

| Findings | Verdict |
|---|---|
| Any BLOCKER | `BLOCK` |
| ≥ 3 MAJOR | `REQUEST CHANGES` |
| 1–2 MAJOR, rest MINOR/NIT | `APPROVE WITH CHANGES` |
| Only MINOR/NIT | `APPROVE` |
| Zero findings | `APPROVE` (still emit the line) |
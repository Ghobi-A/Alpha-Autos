import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * Smoke and regression tests against the production build.
 * Every request to FormSubmit is intercepted: these tests never send a real enquiry.
 */

const PAGES = ["", "accident-claims/", "accident-repairs/", "mechanical-repairs/", "mot/", "engineers-reports/", "privacy/", "thanks/"];
/** Wait for the CSS intro (finite animations) to finish, so checks see the settled page. */
const settle = (page: Page) => page.evaluate(() =>
  Promise.all(document.getAnimations()
    .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
    .map((a) => a.finished.catch(() => undefined))));
const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 861;

/** Fail on console errors and warnings, uncaught exceptions and failed same-site requests. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()}`); });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("response", (r) => { if (r.status() >= 400 && r.url().includes("localhost")) problems.push(`${r.status()} ${r.url()}`); });
  page.on("requestfailed", (r) => {
    const failure = r.failure()?.errorText ?? "";
    // Media requests are cancelled when a video pauses or the page navigates; that is normal.
    if (r.url().includes("localhost") && !/ABORTED|cancelled|NS_BINDING_ABORTED/i.test(failure)) problems.push(`failed ${r.url()} ${failure}`);
  });
  return problems;
}

test.beforeEach(async ({ page }) => {
  // Belt and braces: nothing may reach the real form service from a test.
  await page.route("https://formsubmit.co/**", (route) => route.abort());
});

test.describe("every page", () => {
  for (const path of PAGES) {
    test(`/${path} loads cleanly, fits the screen and passes axe`, async ({ page }) => {
      const problems = watch(page);
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page).toHaveTitle(/Alphas Auto/);
      await page.waitForLoadState("networkidle");
      await settle(page);

      const { scrollWidth, clientWidth } = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
      expect(scrollWidth, "no sideways scrolling").toBeLessThanOrEqual(clientWidth);

      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      expect(problems).toEqual([]);
    });
  }

  test("unknown URLs get the 404 page with a way home", async ({ page }) => {
    const response = await page.goto("no-such-page/");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("link", { name: /home/i }).first().click();
    await expect(page).toHaveURL(/\/Alpha-Autos\/$/);
  });
});

test("internal links resolve and contact links are well formed", async ({ page, request }) => {
  const hrefs = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    for (const a of await page.locator("a[href]").evaluateAll((els) => els.map((e) => ({ href: (e as HTMLAnchorElement).href, rel: e.getAttribute("rel") ?? "", target: e.getAttribute("target") })))) {
      if (a.href.startsWith("tel:")) expect(a.href).toMatch(/^tel:\+44\d{10}$/);
      else if (a.href.startsWith("mailto:")) expect(a.href).toMatch(/^mailto:[^@\s]+@[^@\s]+/);
      else if (a.href.startsWith("http://localhost")) hrefs.add(a.href.split("#")[0]);
      else {
        expect(a.href, "external links use https").toMatch(/^https:\/\//);
        if (a.target === "_blank") expect(a.rel).toContain("noopener");
      }
    }
  }
  for (const href of hrefs) {
    const response = await request.get(href);
    expect(response.status(), href).toBeLessThan(400);
  }
  // Supporting files for search and answer engines.
  for (const file of ["robots.txt", "sitemap.xml", "llms.txt", "llms-full.txt", "img/og-image.jpg"]) {
    expect((await request.get(file)).status(), file).toBe(200);
  }
});

test("skip link moves focus to the main content", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari only tabs to links with the Option key");
  await page.goto("");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main")).toBeFocused();
});

test("mobile menu traps focus and closes with Escape", async ({ page }) => {
  test.skip(!isMobile(page), "The menu button only shows on small screens");
  await page.goto("");
  const toggle = page.getByRole("button", { name: "Menu" });
  await toggle.click();
  await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#site-nav a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
});

test.describe("claim form (FormSubmit mocked)", () => {
  async function fill(page: Page) {
    await page.goto("mot/");
    const form = page.locator("form.claim-form");
    await expect(form.getByLabel("What do you need?")).toHaveValue("mot");
    await form.getByLabel("Full name").fill("Test Customer");
    await form.getByLabel("Contact number").fill("07700 900123");
    await form.getByLabel("Your vehicle registration").fill("AB12 CDE");
    return form;
  }

  test("shows the thank-you only when FormSubmit confirms", async ({ page }) => {
    let posted: Record<string, string> | null = null;
    await page.route("https://formsubmit.co/ajax/**", async (route) => {
      posted = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: "true" }) });
    });
    const form = await fill(page);
    await form.getByRole("button", { name: /send my details/i }).click();
    await expect(page.getByRole("heading", { name: /your details have been sent/i })).toBeFocused();
    expect(posted).toMatchObject({ "Enquiry type": "MOT", "Vehicle registration": "AB12 CDE" });
  });

  test("tells the customer nothing was sent when FormSubmit answers 200 with success false", async ({ page }) => {
    await page.route("https://formsubmit.co/ajax/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: "false", message: "This form needs Activation." }) }));
    const form = await fill(page);
    await form.getByRole("button", { name: /send my details/i }).click();
    await expect(page.getByRole("alert")).toContainText("Your details have not been sent");
    await expect(page.getByText(/have been sent/i)).toHaveCount(0);
    await expect(form.getByLabel("Full name")).toHaveValue("Test Customer");
  });

  test("tells the customer nothing was sent when FormSubmit is down", async ({ page }) => {
    await page.route("https://formsubmit.co/ajax/**", (route) => route.fulfill({ status: 502, body: "Bad gateway" }));
    const form = await fill(page);
    await form.getByRole("button", { name: /send my details/i }).click();
    await expect(page.getByRole("alert")).toContainText("Your details have not been sent");
    await expect(form.getByRole("button", { name: /try again/i })).toBeVisible();
  });

  test("validates before sending", async ({ page }) => {
    let calls = 0;
    await page.route("https://formsubmit.co/ajax/**", (route) => { calls++; return route.abort(); });
    await page.goto("");
    await page.locator("form.claim-form").getByRole("button", { name: /send my details/i }).click();
    const summary = page.locator(".error-summary");
    await expect(summary).toBeFocused();
    await expect(summary).toContainText("Enter your full name");
    expect(calls).toBe(0);
  });
});

test.describe("motion", () => {
  test("reduced motion: no animation libraries, no autoplaying video, no errors", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const problems = watch(page);
    const scripts: string[] = [];
    page.on("request", (r) => { if (r.resourceType() === "script") scripts.push(r.url()); });
    await page.goto("");
    await page.locator(".booth").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    expect(await page.locator(".booth video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await expect(page.locator(".video-toggle")).toHaveCount(0);
    expect(scripts.filter((s) => /gsap|ScrollTrigger|lenis/.test(s))).toEqual([]);
    expect(problems).toEqual([]);
    await context.close();
  });

  test("the booth video can be paused", async ({ page }) => {
    await page.goto("");
    await page.locator(".booth").scrollIntoViewIfNeeded();
    const button = page.locator(".video-toggle");
    await expect(button).toBeVisible();
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    expect(await page.locator(".booth video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });

  test("the footer toggle turns animation off", async ({ page }) => {
    await page.goto("");
    const toggle = page.getByRole("button", { name: /animations/i });
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-reduced", "");
  });
});

test("the workshop reel can be reached and moved with the keyboard", async ({ page }) => {
  await page.goto("");
  const reel = page.getByRole("region", { name: "Workshop photos" });
  // On wide screens the pin is set up after GSAP loads; wait for it before driving it.
  if (!isMobile(page)) await page.locator("[data-reel].is-pinned").waitFor();
  await reel.scrollIntoViewIfNeeded();
  await reel.focus();
  await expect(reel).toBeFocused();
  if (isMobile(page)) {
    // Small screens: a native sideways scroller.
    await reel.evaluate((el) => el.scrollBy({ left: 300 }));
    expect(await reel.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  } else {
    // Wide screens: pinned, and the arrow keys move through it.
    const before = await page.evaluate(() => window.scrollY);
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
  }
  await expect(page.getByRole("link", { name: "Skip the photo reel" })).toHaveAttribute("href", "#after-work");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("content, navigation and the enquiry form all work", async ({ page }) => {
    await page.goto("");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("From the accident to the repair")).toBeVisible();
    const form = page.locator("form.claim-form");
    await expect(form).toHaveAttribute("method", "POST");
    await expect(form).toHaveAttribute("action", /^https:\/\/formsubmit\.co\//);
    // Accident questions are shown (they can't be toggled without JavaScript).
    await expect(form.getByLabel("Accident date")).toBeVisible();
    await page.goto("accident-claims/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

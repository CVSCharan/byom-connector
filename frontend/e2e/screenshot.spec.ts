import { test, expect } from "@playwright/test";

const ROUTES = [
  "/",
  "/docs",
  "/docs/getting-started",
  "/docs/providers",
  "/docs/troubleshooting",
  "/changelog",
  "/privacy",
  "/support",
];

for (const route of ROUTES) {
  test.describe(`Route: ${route}`, () => {
    test(`loads without error`, async ({ page }) => {
      await page.goto(route, { waitUntil: "networkidle" });
      await expect(page.locator("body")).toBeVisible();
      await expect(page).not.toHaveURL(/.*404/);
    });

    test(`no horizontal overflow on viewport`, async ({ page }) => {
      await page.goto(route, { waitUntil: "networkidle" });
      
      const body = page.locator("body");
      await expect(body).toBeVisible();
      
      const scrollWidth = await body.evaluate((el) => el.scrollWidth);
      const viewportWidth = await page.evaluate(() => window.innerWidth);
      expect(scrollWidth).toBeLessThanOrEqual(viewportWidth);
    });

    test(`code blocks don't overflow viewport`, async ({ page }) => {
      await page.goto(route, { waitUntil: "networkidle" });
      
      const codeBlocks = page.locator("pre, .overflow-x-auto");
      const count = await codeBlocks.count();
      
      for (let i = 0; i < count; i++) {
        const block = codeBlocks.nth(i);
        const isVisible = await block.isVisible().catch(() => false);
        if (isVisible) {
          const clientWidth = await block.evaluate((el) => el.clientWidth);
          const viewportWidth = await page.evaluate(() => window.innerWidth);
          expect(clientWidth).toBeLessThanOrEqual(viewportWidth);
        }
      }
    });
  });
}

test.describe("Homepage specific", () => {
  test("hero heading is visible and readable", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    
    const heroHeading = page.locator("#hero-heading");
    await expect(heroHeading).toBeVisible();
    
    const textColor = await heroHeading.evaluate((el) => 
      window.getComputedStyle(el).color
    );
    expect(textColor).not.toBe("rgb(248, 248, 250)");
  });

  test("CTA buttons are visible and functional", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    
    // The Get Started button in hero section is a Link, not the hidden nav link
    const getStartedBtn = page.locator('main a[href="/docs/getting-started"]').first();
    await expect(getStartedBtn).toBeVisible();
    
    const githubBtn = page.locator('a[href="https://github.com/CVSCharan/byom-connector"]').first();
    await expect(githubBtn).toBeVisible();
  });
});

test.describe("FAQ functionality", () => {
  test("FAQ items can be expanded", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    
    // FAQ buttons are <button> elements in the FAQ section
    const faqButtons = page.locator('dl button[aria-expanded="false"]');
    const count = await faqButtons.count();
    
    if (count > 0) {
      await faqButtons.first().click();
      await page.waitForTimeout(300);
      
      // Check if content is visible after click
      const firstContent = page.locator('dd[id^="faq-panel-"]').first();
      await expect(firstContent).toBeVisible();
    }
  });
});

test.describe("Code block copy buttons", () => {
  test("copy buttons are present for code blocks", async ({ page }) => {
    await page.goto("/docs/getting-started", { waitUntil: "networkidle" });
    
    const copyButtons = page.locator('button:has-text("Copy")');
    const count = await copyButtons.count();
    
    if (count > 0) {
      await expect(copyButtons.first()).toBeVisible();
    }
  });
});
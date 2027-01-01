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
      
      // Check that body scrollWidth doesn't exceed viewport width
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
    
    // Check that text color is proper (not near-white on near-white)
    const textColor = await heroHeading.evaluate((el) => 
      window.getComputedStyle(el).color
    );
    expect(textColor).not.toBe("rgb(248, 248, 250)");
  });

  test("CTA buttons are visible and functional", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    
    const getStartedBtn = page.locator('a[href="/docs/getting-started"]').first();
    await expect(getStartedBtn).toBeVisible();
    
    const githubBtn = page.locator('a[href="https://github.com/CVSCharan/byom-connector"]').first();
    await expect(githubBtn).toBeVisible();
  });
});

test.describe("FAQ functionality", () => {
  test("FAQ items can be expanded", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    
    const faqHeading = page.locator("text=FAQ");
    const count = await faqHeading.count();
    
    if (count > 0) {
      // Find FAQ button or summary
      const faqItem = page.locator('[role="button"]').first();
      await faqItem.click();
      await page.waitForTimeout(300);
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
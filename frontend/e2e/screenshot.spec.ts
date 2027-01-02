import { test, expect } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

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

  test("CTA buttons are visible and navigate correctly", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Primary hero CTA scrolls to #install; secondary CTA navigates to /docs/getting-started
    const docsBtn = page.locator('main a[href="/docs/getting-started"]').first();
    await expect(docsBtn).toBeVisible();
    await docsBtn.click();
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/.*docs\/getting-started/);

    await page.goBack();
    await page.waitForLoadState("networkidle");
    const githubBtn = page.locator('main a[href="https://github.com/CVSCharan/byom-connector"]').first();
    await expect(githubBtn).toBeVisible();
  });

  test("Guided installation workspace switches OS and steps", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const winTab = page.getByRole("tab", { name: "Windows" });
    await winTab.click();
    await expect(winTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#install")).toContainText("USERPROFILE");

    const verifyStep = page.getByRole("button", { name: /Verify & restart/i });
    await verifyStep.click();
    await expect(page.locator("#install")).toContainText("Restart Antigravity completely");
  });
});

test.describe("FAQ functionality", () => {
  test("FAQ items can be expanded and collapsed", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const faqButtons = page.locator("dl button[aria-controls]");
    const count = await faqButtons.count();
    expect(count).toBeGreaterThan(0);

    const firstButton = faqButtons.first();
    await expect(firstButton).toHaveAttribute("aria-expanded", "false");

    await firstButton.click();
    await expect(firstButton).toHaveAttribute("aria-expanded", "true");
    const firstContent = page.locator('dd[id^="faq-panel-"]').first();
    await expect(firstContent).toBeVisible();

    await firstButton.click();
    await expect(firstButton).toHaveAttribute("aria-expanded", "false");
    await expect(firstContent).toBeHidden();
  });
});

test.describe("Code block copy buttons", () => {
  test("copy buttons are present and copy to clipboard", async ({ page }) => {
    await page.goto("/docs/getting-started", { waitUntil: "networkidle" });
    
    const copyButtons = page.locator('button:has-text("Copy")');
    const count = await copyButtons.count();
    
    expect(count).toBeGreaterThan(0);
    
    // Test copy functionality
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    
    await copyButtons.first().click();
    await page.waitForTimeout(300);
    
    // Verify clipboard content was set
    const clipboardText = await page.evaluate(async () => {
      return await navigator.clipboard.readText();
    });
    
    expect(clipboardText.length).toBeGreaterThan(0);
  });
});

test.describe("Screenshot capture", () => {
  test("captures full page screenshot", async ({ page }, testInfo) => {
    await page.goto("/", { waitUntil: "networkidle" });
    
    const safe = "home";
    const screenshotPath = path.join(
      "test-results",
      "screenshots",
      testInfo.project.name,
      `${safe}.png`
    );
    
    await page.screenshot({
      path: screenshotPath,
      fullPage: true,
    });
    
    // Verify screenshot file was created
    const fullSmsPath = path.join(process.cwd(), screenshotPath);
    expect(fs.existsSync(fullSmsPath)).toBe(true);
  });
});
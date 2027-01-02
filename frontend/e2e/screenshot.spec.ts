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

  test("Guided installation workspace starts at Prerequisites, supports arrow-key OS tabs, steps, wrap toggle, and advanced panels", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // F16: Starts at Prerequisites
    await expect(page.locator("#install")).toContainText("Step 1 of 4");
    await expect(page.locator("#install")).toContainText("Check prerequisites before installing");

    // F15: OS tabs support ArrowRight / ArrowLeft keyboard navigation
    const unixTab = page.getByRole("tab", { name: "macOS / Linux" });
    const winTab = page.getByRole("tab", { name: "Windows" });
    const nextBtn = page.getByRole("button", { name: "Next step →" });

    // Step to Install connector on macOS / Linux and test exact unwrapped + wrapped clipboard
    await nextBtn.click();
    const expectedUnixClone =
      'git clone "https://github.com/CVSCharan/byom-connector.git" \\\n  "$HOME/.gemini/config/plugins/byom-connector"';
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.locator("#install").getByRole("button", { name: "Copy command" }).first().click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expectedUnixClone);

    const wrapBtn = page.locator("#install").getByRole("button", { name: "Wrap" }).first();
    await wrapBtn.click();
    await expect(page.locator("#install").getByRole("button", { name: "Unwrap" }).first()).toBeVisible();
    await page.locator("#install").getByRole("button", { name: "Copy command" }).first().click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expectedUnixClone);

    // Switch to Windows via ArrowRight and test exact unwrapped + wrapped clipboard
    await unixTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(winTab).toBeFocused();
    await expect(winTab).toHaveAttribute("aria-selected", "true");

    const expectedWinClone =
      'git clone "https://github.com/CVSCharan/byom-connector.git" `\n  "$env:USERPROFILE\\.gemini\\config\\plugins\\byom-connector"';
    await page.locator("#install").getByRole("button", { name: "Copy command" }).first().click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expectedWinClone);

    await page.locator("#install").getByRole("button", { name: "Unwrap" }).first().click();
    await page.locator("#install").getByRole("button", { name: "Copy command" }).first().click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expectedWinClone);

    // Step to Verify & restart and expand separate Advanced & Uninstall blocks (F19)
    await nextBtn.click();
    await nextBtn.click();
    await expect(page.locator("#install")).toContainText("Restart Antigravity completely");
    await page.getByRole("button", { name: /Show advanced & uninstall/i }).click();
    await expect(page.locator("#install")).toContainText('agy-byom settings --hide "<provider>/<model>" --sync');
    await expect(page.locator("#install")).toContainText("agy-byom sync-antigravity --remove");

    // Previous button navigates back
    await page.getByRole("button", { name: "← Previous" }).click();
    await expect(page.locator("#install")).toContainText("Step 3 of 4");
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
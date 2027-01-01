import { test, expect } from "@playwright/test";

const ROUTES = ["/", "/docs", "/docs/getting-started", "/docs/providers", "/docs/troubleshooting", "/changelog", "/privacy", "/support"];

for (const route of ROUTES) {
  test(`screenshot ${route}`, async ({ page }, testInfo) => {
    await page.goto(route, { waitUntil: "networkidle" });
    await expect(page.locator("body")).toBeVisible();

    const safe = route === "/" ? "home" : route.replaceAll("/", "-").replace(/^-/, "");
    await page.screenshot({
      path: `test-results/screenshots/${testInfo.project.name}/${safe}.png`,
      fullPage: true,
    });
  });
}

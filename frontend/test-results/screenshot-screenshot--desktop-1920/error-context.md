# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: screenshot.spec.ts >> screenshot /
- Location: e2e/screenshot.spec.ts:6:3

# Error details

```
Error: page.goto: Target page, context or browser has been closed
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test";
  2  | 
  3  | const ROUTES = ["/", "/docs", "/docs/getting-started", "/docs/providers", "/docs/troubleshooting", "/changelog", "/privacy", "/support"];
  4  | 
  5  | for (const route of ROUTES) {
  6  |   test(`screenshot ${route}`, async ({ page }, testInfo) => {
> 7  |     await page.goto(route, { waitUntil: "networkidle" });
     |                ^ Error: page.goto: Target page, context or browser has been closed
  8  |     await expect(page.locator("body")).toBeVisible();
  9  | 
  10 |     const safe = route === "/" ? "home" : route.replaceAll("/", "-").replace(/^-/, "");
  11 |     await page.screenshot({
  12 |       path: `test-results/screenshots/${testInfo.project.name}/${safe}.png`,
  13 |       fullPage: true,
  14 |     });
  15 |   });
  16 | }
  17 | 
```
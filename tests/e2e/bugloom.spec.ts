import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 375, height: 812 },
];

for (const vp of VIEWPORTS) {
  test.describe(`Bugloom ${vp.name} (${vp.width}x${vp.height})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("renders landing page, interactive replay demo, and public docs", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Every bug has a story");

      // Play synthetic demo and switch tabs
      await page.getByRole("button", { name: "Play" }).click();
      await page.getByRole("tab", { name: /Network/i }).click();
      await expect(page.getByText(/POST 500/i)).toBeVisible();

      await page.goto("/features");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      await page.goto("/docs");
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Documentation");
    });

    test("authenticates demo user and navigates workspace", async ({ page }) => {
      await page.goto("/app");
      await page.getByRole("button", { name: /Continue with Synthetic Demo Account/i }).click();
      await expect(page.getByRole("heading", { name: /Workspace Overview/i })).toBeVisible();
    });
  });
}

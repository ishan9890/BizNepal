import { expect, test } from "@playwright/test";

test.describe("mobile layout", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("landing page does not scroll sideways and the menu opens", async ({ page }) => {
    await page.goto("/");
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflows).toBe(false);

    await page.getByLabel("Open menu").click();
    await expect(page.getByRole("link", { name: "Features" }).first()).toBeVisible();
  });
});
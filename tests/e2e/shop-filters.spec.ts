import { expect, test } from "@playwright/test";

// Lesson 5: filters, sorting, pagination and the 404 page, against the Lesson 2 seed
// (32 active products, so 3 pages of 12).

test("the shop splits products into pages", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByText(/Showing 1–12 of \d+ products/)).toBeVisible();
  await page.getByRole("navigation", { name: "Pagination" }).getByRole("link", { name: "Next" }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByText(/Showing 13–24 of \d+ products/)).toBeVisible();

  // A page past the end shows the last page instead of an empty list.
  await page.goto("/shop?page=99");
  await expect(page.locator('main a[href^="/products/"]').first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Next" })).toHaveCount(0);
});

test("a shopper can sort by price", async ({ page }) => {
  await page.goto("/shop");
  await page.getByLabel("Sort by").selectOption("price-asc");
  await expect(page).toHaveURL(/sort=price-asc/);
  // The cheapest product in the seed (from NPR 250) comes first.
  await expect(page.locator('main a[href^="/products/"]').first()).toHaveAttribute("href", "/products/timur-sichuan-pepper");
});

test("a shopper can filter by brand and remove the filter", async ({ page, isMobile }) => {
  await page.goto("/shop?category=handicrafts");
  // On phones the filters are folded into a <details>; on desktop they sit in a sidebar.
  if (isMobile) await page.locator("summary", { hasText: "Filters" }).click();
  await page.getByRole("checkbox", { name: /Patan Metalworks/ }).check();
  await page.getByRole("button", { name: "Apply filters" }).click();

  await expect(page).toHaveURL(/brand=Patan\+Metalworks/);
  await expect(page.getByRole("link", { name: "Hand-Hammered Singing Bowl" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Lokta Paper Journal" })).toHaveCount(0);

  await page.getByRole("list", { name: "Active filters" }).getByRole("link", { name: /Patan Metalworks/ }).click();
  await expect(page).not.toHaveURL(/brand=/);
  await expect(page.getByRole("link", { name: "Lokta Paper Journal" })).toBeVisible();
});

test("price and rating filters come from the URL", async ({ page }) => {
  await page.goto("/shop?min=10000");
  await expect(page.getByRole("link", { name: "Mandala Thangka Painting" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Masala Chiya Blend" })).toHaveCount(0);
  await expect(page.getByRole("list", { name: "Active filters" })).toContainText("From NPR 10,000");

  // Nonsense in the URL is ignored, not an error.
  const response = await page.goto("/shop?page=banana&sort=cheapest&rating=9&min=abc");
  expect(response?.status()).toBe(200);
  await expect(page.getByText(/Showing 1–12/)).toBeVisible();
});

test("an unknown URL shows our 404 page with a way back", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: /couldn.t find that page/ })).toBeVisible();
  await expect(page).toHaveTitle(/Page not found/);
  await page.getByRole("link", { name: "Browse all products" }).click();
  await expect(page).toHaveURL(/\/shop$/);
});

test("clearing filters also clears the boxes", async ({ page, isMobile }) => {
  await page.goto("/shop?category=handicrafts&brand=Patan+Metalworks&min=1000");
  if (isMobile) await page.locator("summary", { hasText: "Filters" }).click();
  await expect(page.getByRole("checkbox", { name: /Patan Metalworks/ })).toBeChecked();
  await page.getByRole("link", { name: "Clear", exact: true }).click();
  await expect(page).toHaveURL(/\/shop\?category=handicrafts$/);
  if (isMobile && !(await page.getByRole("checkbox", { name: /Patan Metalworks/ }).isVisible())) {
    await page.locator("summary", { hasText: "Filters" }).click();
  }
  await expect(page.getByRole("checkbox", { name: /Patan Metalworks/ })).not.toBeChecked();
  await expect(page.getByRole("spinbutton", { name: "Minimum price" })).toHaveValue("");
});

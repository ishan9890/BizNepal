import { expect, test } from "@playwright/test";

// These tests read the seed data from Lesson 2 (34 products, 6 categories).
// We find products by their link role: Next.js keeps the page you just left in the
// DOM (hidden) for fast "back" navigation, and role queries skip hidden elements.

test("the home page shows the hero, categories and products", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Nepali makers");
  await expect(page.getByRole("heading", { name: "Customer favourites" })).toBeVisible();
  // At least one real product card links to its page.
  await expect(page.locator('main a[href^="/products/"]').first()).toBeVisible();
});

test("a shopper can filter the shop by category", async ({ page }) => {
  await page.goto("/shop");
  await page.getByRole("link", { name: "Handicrafts", exact: true }).last().click();
  await expect(page).toHaveURL(/category=handicrafts/);
  await expect(page.getByRole("heading", { level: 1, name: "Handicrafts" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Hand-Hammered Singing Bowl" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Pure Pashmina Shawl" })).toHaveCount(0);
});

test("search finds products and explains when nothing matches", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("searchbox").first();
  await search.fill("pashmina");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/shop\?q=pashmina/);
  await expect(page.getByRole("link", { name: "Pure Pashmina Shawl" })).toBeVisible();

  await page.goto("/shop?q=zzzz");
  await expect(page.getByRole("heading", { name: "No products match" })).toBeVisible();
});

test("the product page shows price, options and reviews", async ({ page }) => {
  await page.goto("/products/pure-pashmina-shawl");
  await expect(page.getByRole("heading", { level: 1, name: "Pure Pashmina Shawl" })).toBeVisible();
  await expect(page.getByText("Maroon", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Reviews" })).toBeVisible();
  await expect(page).toHaveTitle(/Pure Pashmina Shawl/);
});

for (const slug of ["cotton-kurta-suruwal-set", "shilajit-resin"]) {
  test(`hidden product "${slug}" is not shown to customers`, async ({ page }) => {
    // The product page streams, so its 200 status is sent before notFound() runs.
    // Next.js still adds noindex, so search engines drop the page.
    await page.goto(`/products/${slug}`);
    await expect(page.locator('meta[name="robots"][content="noindex"]')).not.toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1, name: /couldn.t find that page/ })).toBeVisible();
  });
}

test("help pages load", async ({ page }) => {
  for (const [path, heading] of [
    ["/faq", /questions/i],
    ["/shipping-returns", /shipping/i],
    ["/contact", /contact/i],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  }
});

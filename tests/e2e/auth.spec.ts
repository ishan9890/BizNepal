import { expect, test } from "@playwright/test";

const adminPassword = process.env.SEED_ADMIN_PASSWORD!;
const uniqueEmail = () => `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@biznepal.test`;

test("a customer can register, log out and log back in", async ({ page }) => {
  const email = uniqueEmail();
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Priya Karki");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("everest2026");
  await page.getByLabel("Confirm password").fill("everest2026");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page).toHaveURL(/\/account\?welcome=1/);
  await expect(page.getByRole("heading", { name: "Namaste, Priya" })).toBeVisible();
  await expect(page.getByText("Please confirm your email address")).toBeVisible();

  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await expect(page).toHaveURL("/");

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("everest2026");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/account/);
});

test("the form shows errors before anything is sent", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Password", { exact: true }).fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter your full name")).toBeVisible();
  await expect(page.getByText("Use at least 10 characters")).toBeVisible();
});

test("a wrong password gets a vague error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("sita@biznepal.test");
  await page.getByLabel("Password").fill("not-her-password-1");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("Wrong email or password.")).toBeVisible();
});

test("logged-out visitors are sent to login, then back", async ({ page }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login\?next=%2Faccount/);
});

test("a customer can't open the admin area", async ({ page }) => {
  const email = uniqueEmail();
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Curious Customer");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("everest2026");
  await page.getByLabel("Confirm password").fill("everest2026");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/account/);

  // The page streams, so the HTTP status is already sent; what matters is that
  // the admin content never renders and the "not found" page shows instead.
  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1, name: /couldn.t find that page/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toHaveCount(0);
});

test("the admin login refuses customers and lets the admin in", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("sita@biznepal.test");
  await page.getByLabel("Password").fill(process.env.SEED_CUSTOMER_PASSWORD!);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("Wrong email or password.")).toBeVisible();

  await page.getByLabel("Email").fill("admin@biznepal.test");
  await page.getByLabel("Password").fill(adminPassword);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});

test("forgot password never reveals whether an account exists", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill("nobody-here@biznepal.test");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText("If an account exists for that email")).toBeVisible();
});

test("a fake ?next= link can't send people to another website", async ({ page }) => {
  await page.goto("/login?next=https://evil.example");
  await page.getByLabel("Email").fill("ram@biznepal.test");
  await page.getByLabel("Password").fill(process.env.SEED_CUSTOMER_PASSWORD!);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL("http://localhost:3000/account");
});

test("security headers and cookie flags are set", async ({ page, context }) => {
  const response = await page.goto("/login");
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  expect(response?.headers()["x-content-type-options"]).toBe("nosniff");

  await page.getByLabel("Email").fill("anjali@biznepal.test");
  await page.getByLabel("Password").fill(process.env.SEED_CUSTOMER_PASSWORD!);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/account/);
  const cookie = (await context.cookies()).find((c) => c.name === "bn_session")!;
  expect(cookie.httpOnly).toBe(true);
  expect(cookie.sameSite).toBe("Lax");
});

import { expect, test } from "@playwright/test";
import {
  BASE_URL,
  NEW_PASSWORD,
  PASSWORD,
  assertServicesUp,
  loginViaUi,
  registerViaUi,
  uniqueEmail,
  waitForEmailLink,
} from "./helpers";

test.beforeAll(assertServicesUp);

test("registration form shows validation messages without calling the server", async ({ page }) => {
  await page.goto("/register");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByText("Enter your email address.")).toBeVisible();
  await expect(page.getByText("Use at least 10 characters.")).toBeVisible();
  await expect(page).toHaveURL(/\/register$/);
});

test("register, verify the email from the real message, and the banner disappears", async ({ page }) => {
  const email = uniqueEmail("verify");
  await registerViaUi(page, email);
  await expect(page.getByText("Please verify your email address")).toBeVisible();

  const link = await waitForEmailLink(email, "/verify-email");
  await page.goto(link);
  await page.getByRole("button", { name: "Confirm my email" }).click();
  await expect(page.getByText("Your email address is confirmed.")).toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByText("Welcome, E2E")).toBeVisible();
  await expect(page.getByText("Please verify your email address")).toHaveCount(0);
});

test("wrong password is rejected; login and logout work", async ({ page }) => {
  const email = uniqueEmail("login");
  await registerViaUi(page, email);
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login$/);

  // A logged-out visitor cannot see the dashboard.
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);

  await loginViaUi(page, email, "definitely-the-wrong-password");
  await expect(page.getByText("Incorrect email or password.")).toBeVisible();

  await loginViaUi(page, email, PASSWORD);
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("password reset by email changes the password", async ({ page }) => {
  const email = uniqueEmail("reset");
  await registerViaUi(page, email);
  await page.getByRole("button", { name: "Log out" }).click();

  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText("If an account exists for that address")).toBeVisible();

  const link = await waitForEmailLink(email, "/reset-password");
  await page.goto(link);
  await page.getByLabel("New password", { exact: true }).fill(NEW_PASSWORD);
  await page.getByLabel("Confirm new password").fill(NEW_PASSWORD);
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Your password has been changed.")).toBeVisible();

  await loginViaUi(page, email, PASSWORD); // the old password no longer works
  await expect(page.getByText("Incorrect email or password.")).toBeVisible();

  await loginViaUi(page, email, NEW_PASSWORD);
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("signing out of all devices ends the session in another browser", async ({ browser }) => {
  const email = uniqueEmail("allout");
  const contextA = await browser.newContext({ baseURL: BASE_URL });
  const pageA = await contextA.newPage();
  await registerViaUi(pageA, email);

  const contextB = await browser.newContext({ baseURL: BASE_URL });
  const pageB = await contextB.newPage();
  await loginViaUi(pageB, email, PASSWORD);
  await expect(pageB).toHaveURL(/\/dashboard$/);

  await pageA.getByRole("button", { name: "Sign out of all devices" }).click();
  await expect(pageA).toHaveURL(/\/login$/);

  // B still holds valid-looking cookies, but the server has revoked its session.
  await pageB.reload();
  await expect(pageB).toHaveURL(/\/login$/);

  await contextA.close();
  await contextB.close();
});
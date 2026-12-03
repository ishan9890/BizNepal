import { expect, type Page } from "@playwright/test";

export const BASE_URL = "http://localhost:3000";
const BACKEND = "http://127.0.0.1:8000";
const MAILPIT = "http://localhost:8025";

export const PASSWORD = "e2e-test-password-1";
export const NEW_PASSWORD = "another-e2e-password-2";

/** A fresh address per call, so repeated runs never collide with earlier test users. */
export function uniqueEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}@example.com`;
}

/** Fails fast with a clear message if something the tests depend on is not running. */
export async function assertServicesUp(): Promise<void> {
  const checks: Array<[string, string]> = [
    ["The backend (with PostgreSQL)", `${BACKEND}/api/v1/health/db`],
    ["Mailpit", `${MAILPIT}/api/v1/messages`],
  ];
  for (const [name, url] of checks) {
    const ok = await fetch(url)
      .then((response) => response.ok)
      .catch(() => false);
    if (!ok) throw new Error(`${name} is not reachable at ${url}. Start it before running e2e.`);
  }
}

/** Polls Mailpit until an email to `to` contains a link like .../<path>?token=... */
export async function waitForEmailLink(to: string, path: string): Promise<string> {
  const pattern = new RegExp(`https?://\\S+${path}\\?token=[\\w-]+`);
  for (let attempt = 0; attempt < 20; attempt++) {
    const search = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`);
    if (search.ok) {
      const { messages } = (await search.json()) as { messages?: Array<{ ID: string }> };
      for (const message of messages ?? []) {
        const detail = await fetch(`${MAILPIT}/api/v1/message/${message.ID}`);
        const { Text } = (await detail.json()) as { Text?: string };
        const hit = Text?.match(pattern);
        if (hit) return hit[0];
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`No email containing a ${path} link arrived for ${to}`);
}

export async function registerViaUi(page: Page, email: string): Promise<void> {
  await page.goto("/register");
  await page.getByLabel("Full name").fill("E2E Tester");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

export async function loginViaUi(page: Page, email: string, password: string): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}
# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth.spec.ts >> registration form shows validation messages without calling the server
- Location: e2e\auth.spec.ts:15:1

# Error details

```
Error: The backend (with PostgreSQL) is not reachable at http://127.0.0.1:8000/api/v1/health/db. Start it before running e2e.
```

# Test source

```ts
  1  | import { expect, type Page } from "@playwright/test";
  2  | 
  3  | export const BASE_URL = "http://localhost:3000";
  4  | const BACKEND = "http://127.0.0.1:8000";
  5  | const MAILPIT = "http://localhost:8025";
  6  | 
  7  | export const PASSWORD = "e2e-test-password-1";
  8  | export const NEW_PASSWORD = "another-e2e-password-2";
  9  | 
  10 | /** A fresh address per call, so repeated runs never collide with earlier test users. */
  11 | export function uniqueEmail(prefix: string): string {
  12 |   return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}@example.com`;
  13 | }
  14 | 
  15 | /** Fails fast with a clear message if something the tests depend on is not running. */
  16 | export async function assertServicesUp(): Promise<void> {
  17 |   const checks: Array<[string, string]> = [
  18 |     ["The backend (with PostgreSQL)", `${BACKEND}/api/v1/health/db`],
  19 |     ["Mailpit", `${MAILPIT}/api/v1/messages`],
  20 |   ];
  21 |   for (const [name, url] of checks) {
  22 |     const ok = await fetch(url)
  23 |       .then((response) => response.ok)
  24 |       .catch(() => false);
> 25 |     if (!ok) throw new Error(`${name} is not reachable at ${url}. Start it before running e2e.`);
     |                    ^ Error: The backend (with PostgreSQL) is not reachable at http://127.0.0.1:8000/api/v1/health/db. Start it before running e2e.
  26 |   }
  27 | }
  28 | 
  29 | /** Polls Mailpit until an email to `to` contains a link like .../<path>?token=... */
  30 | export async function waitForEmailLink(to: string, path: string): Promise<string> {
  31 |   const pattern = new RegExp(`https?://\\S+${path}\\?token=[\\w-]+`);
  32 |   for (let attempt = 0; attempt < 20; attempt++) {
  33 |     const search = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`);
  34 |     if (search.ok) {
  35 |       const { messages } = (await search.json()) as { messages?: Array<{ ID: string }> };
  36 |       for (const message of messages ?? []) {
  37 |         const detail = await fetch(`${MAILPIT}/api/v1/message/${message.ID}`);
  38 |         const { Text } = (await detail.json()) as { Text?: string };
  39 |         const hit = Text?.match(pattern);
  40 |         if (hit) return hit[0];
  41 |       }
  42 |     }
  43 |     await new Promise((resolve) => setTimeout(resolve, 500));
  44 |   }
  45 |   throw new Error(`No email containing a ${path} link arrived for ${to}`);
  46 | }
  47 | 
  48 | export async function registerViaUi(page: Page, email: string): Promise<void> {
  49 |   await page.goto("/register");
  50 |   await page.getByLabel("Full name").fill("E2E Tester");
  51 |   await page.getByLabel("Email").fill(email);
  52 |   await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  53 |   await page.getByRole("button", { name: "Create account" }).click();
  54 |   await expect(page).toHaveURL(/\/dashboard$/);
  55 | }
  56 | 
  57 | export async function loginViaUi(page: Page, email: string, password: string): Promise<void> {
  58 |   await page.goto("/login");
  59 |   await page.getByLabel("Email").fill(email);
  60 |   await page.getByLabel("Password", { exact: true }).fill(password);
  61 |   await page.getByRole("button", { name: "Log in" }).click();
  62 | }
```
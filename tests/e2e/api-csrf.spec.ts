import { expect, test } from "@playwright/test";

test("API writes from another website are blocked", async ({ request }) => {
  const response = await request.post("/api/health", { headers: { Origin: "https://evil.example" } });
  expect(response.status()).toBe(403);
});

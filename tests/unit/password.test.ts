import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

describe("password hashing", () => {
  it("produces an Argon2id hash that is not the password", async () => {
    const h = await hashPassword("correct horse battery staple");
    expect(h.startsWith("$argon2id$")).toBe(true);
    expect(h).not.toContain("correct horse");
  });

  it("verifies the right password and rejects a wrong one", async () => {
    const h = await hashPassword("Kathmandu#2026");
    expect(await verifyPassword(h, "Kathmandu#2026")).toBe(true);
    expect(await verifyPassword(h, "kathmandu#2026")).toBe(false);
  });

  it("gives different hashes for the same password (random salt)", async () => {
    expect(await hashPassword("same")).not.toBe(await hashPassword("same"));
  });

  it("returns false instead of throwing on a corrupt hash", async () => {
    expect(await verifyPassword("not-a-hash", "x")).toBe(false);
  });
});

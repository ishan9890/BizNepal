import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "@/lib/security/safe-redirect";
import { generateToken, hashToken } from "@/lib/security/tokens";
import { changePasswordSchema, loginSchema, profileSchema, registerSchema } from "@/lib/validations/auth";

const valid = { name: "Sita Shrestha", email: "Sita@Example.COM ", password: "himalaya2026", confirmPassword: "himalaya2026" };

describe("registerSchema", () => {
  it("accepts a valid registration and normalises the email", () => {
    const result = registerSchema.parse(valid);
    expect(result.email).toBe("sita@example.com");
  });

  it("drops fields we never accept from the browser, like a role", () => {
    const result = registerSchema.parse({ ...valid, role: "ADMIN", status: "ACTIVE" });
    expect(result).not.toHaveProperty("role");
    expect(result).not.toHaveProperty("status");
  });

  it.each([
    ["short", "too short"],
    ["onlyletterslong", "no number"],
    ["1234567890", "no letter"],
  ])("rejects the password %s (%s)", (password) => {
    expect(registerSchema.safeParse({ ...valid, password, confirmPassword: password }).success).toBe(false);
  });

  it("rejects mismatched confirmation", () => {
    const r = registerSchema.safeParse({ ...valid, confirmPassword: "different2026" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["confirmPassword"]);
  });

  it("rejects an invalid email", () => {
    expect(registerSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
  });
});

describe("other auth schemas", () => {
  it("login requires both fields", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", password: "" }).success).toBe(false);
  });

  it("change password refuses reusing the current password", () => {
    const r = changePasswordSchema.safeParse({ currentPassword: "same12345678", newPassword: "same12345678", confirmPassword: "same12345678" });
    expect(r.success).toBe(false);
  });

  it("profile accepts Nepali mobile numbers and an empty phone", () => {
    expect(profileSchema.parse({ name: "Ram Thapa", phone: "9841234567" }).phone).toBe("9841234567");
    expect(profileSchema.parse({ name: "Ram Thapa", phone: "" }).phone).toBeNull();
    expect(profileSchema.safeParse({ name: "Ram Thapa", phone: "12345" }).success).toBe(false);
  });
});

describe("tokens", () => {
  it("are long, random and URL-safe", () => {
    const a = generateToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(generateToken()).not.toBe(a);
  });

  it("hash to the same value every time, and never contain the token", () => {
    const t = generateToken();
    expect(hashToken(t)).toBe(hashToken(t));
    expect(hashToken(t)).not.toContain(t);
  });
});

describe("safeRedirectPath (open-redirect protection)", () => {
  it.each(["/account", "/account/orders?page=2", "/admin"])("allows our own path %s", (p) => {
    expect(safeRedirectPath(p)).toBe(p);
  });
  it.each(["https://evil.com", "//evil.com", "/\\evil.com", "javascript:alert(1)", 42, undefined])(
    "blocks %s",
    (p) => expect(safeRedirectPath(p, "/account")).toBe("/account"),
  );
});

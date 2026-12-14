/**
 * Integration tests for accounts: real database, fake mailbox.
 * Each test user gets a unique email and is deleted afterwards.
 */
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { testDb as db } from "../helpers/db";

// Catch outgoing emails instead of sending them, so tests can read the links.
const outbox: { to: string; text: string }[] = [];
vi.mock("@/lib/mail/mailer", () => ({
  sendEmail: async (email: { to: string; text: string }) => {
    outbox.push(email);
  },
}));
// The service imports session.ts, which imports next/headers. Tests never call
// cookies(), so a stub is enough.
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));

const auth = await import("@/lib/services/auth-service");
const { enforceRateLimit, RateLimitError } = await import("@/lib/security/rate-limit");

const runId = Date.now().toString(36);
let n = 0;
const newEmail = () => `test-${runId}-${++n}@biznepal.test`;
const linkToken = (text: string) => text.match(/token=([A-Za-z0-9_-]+)/)![1];
const lastEmailTo = (to: string) => outbox.filter((e) => e.to === to).at(-1)!;

beforeEach(() => {
  outbox.length = 0;
});

afterAll(async () => {
  await db.user.deleteMany({ where: { email: { startsWith: `test-${runId}-` } } });
  await db.rateLimit.deleteMany({ where: { key: { startsWith: `test:${runId}` } } });
  await db.$disconnect();
});

async function register(password = "himalaya2026") {
  const email = newEmail();
  const user = await auth.registerUser({ name: "Test Customer", email, password });
  return { user, email, password };
}

describe("registration", () => {
  it("creates a CUSTOMER with a hashed password, a cart and a wishlist", async () => {
    const { user, password } = await register();
    const row = await db.user.findUniqueOrThrow({ where: { id: user.id }, include: { role: true, cart: true, wishlist: true } });
    expect(row.role.name).toBe("CUSTOMER");
    expect(row.passwordHash).not.toContain(password);
    expect(row.cart).not.toBeNull();
    expect(row.wishlist).not.toBeNull();
    expect(row.emailVerifiedAt).toBeNull();
  });

  it("refuses a second account with the same email", async () => {
    const { email } = await register();
    await expect(auth.registerUser({ name: "Copy", email, password: "himalaya2026" })).rejects.toBeInstanceOf(auth.EmailTakenError);
  });

  it("sends a verification email whose link works exactly once", async () => {
    const { user, email } = await register();
    const token = linkToken(lastEmailTo(email).text);
    await auth.verifyEmail(token);
    expect((await db.user.findUniqueOrThrow({ where: { id: user.id } })).emailVerifiedAt).not.toBeNull();
    await expect(auth.verifyEmail(token)).rejects.toBeInstanceOf(auth.InvalidTokenError);
  });

  it("stores only the hash of the email token", async () => {
    const { user, email } = await register();
    const token = linkToken(lastEmailTo(email).text);
    const rows = await db.emailToken.findMany({ where: { userId: user.id } });
    expect(rows.some((r) => r.tokenHash === token)).toBe(false);
  });
});

describe("login", () => {
  it("accepts the right password and refuses a wrong one", async () => {
    const { email, password } = await register();
    expect(await auth.authenticate(email, password)).not.toBeNull();
    expect(await auth.authenticate(email, "wrong-password-1")).toBeNull();
  });

  it("returns null for an unknown email (without throwing)", async () => {
    expect(await auth.authenticate(newEmail(), "whatever123")).toBeNull();
  });

  it("refuses a suspended user even with the right password", async () => {
    const { user, email, password } = await register();
    await db.user.update({ where: { id: user.id }, data: { status: "SUSPENDED" } });
    expect(await auth.authenticate(email, password)).toBeNull();
  });
});

describe("password reset", () => {
  it("changes the password, logs out every session and can't be reused", async () => {
    const { user, email, password } = await register();
    await db.session.create({ data: { userId: user.id, tokenHash: `t-${runId}-${n}`, expiresAt: new Date(Date.now() + 86_400_000) } });

    await auth.requestPasswordReset(email);
    const token = linkToken(lastEmailTo(email).text);
    await auth.resetPassword(token, "newpassword2026");

    expect(await auth.authenticate(email, password)).toBeNull();
    expect(await auth.authenticate(email, "newpassword2026")).not.toBeNull();
    expect(await db.session.count({ where: { userId: user.id, revokedAt: null } })).toBe(0);
    await expect(auth.resetPassword(token, "another2026xx")).rejects.toBeInstanceOf(auth.InvalidTokenError);
  });

  it("sends nothing for an unknown email, but doesn't reveal that", async () => {
    await expect(auth.requestPasswordReset(newEmail())).resolves.toBeUndefined();
    expect(outbox).toHaveLength(0);
  });

  it("refuses an expired link", async () => {
    const { email } = await register();
    await auth.requestPasswordReset(email);
    const token = linkToken(lastEmailTo(email).text);
    await db.emailToken.updateMany({ where: { purpose: "RESET_PASSWORD", user: { email } }, data: { expiresAt: new Date(Date.now() - 1000) } });
    await expect(auth.resetPassword(token, "newpassword2026")).rejects.toBeInstanceOf(auth.InvalidTokenError);
  });

  it("only the newest link works", async () => {
    const { email } = await register();
    await auth.requestPasswordReset(email);
    const first = linkToken(lastEmailTo(email).text);
    await auth.requestPasswordReset(email);
    await expect(auth.resetPassword(first, "newpassword2026")).rejects.toBeInstanceOf(auth.InvalidTokenError);
  });
});

describe("change password", () => {
  it("needs the current password and keeps only the current session", async () => {
    const { user, password } = await register();
    const keep = await db.session.create({ data: { userId: user.id, tokenHash: `keep-${runId}-${n}`, expiresAt: new Date(Date.now() + 86_400_000) } });
    await db.session.create({ data: { userId: user.id, tokenHash: `other-${runId}-${n}`, expiresAt: new Date(Date.now() + 86_400_000) } });

    await expect(auth.changePassword(user.id, "wrong-password-1", "brandnew2026", keep.id)).rejects.toBeInstanceOf(auth.WrongPasswordError);
    await auth.changePassword(user.id, password, "brandnew2026", keep.id);

    const active = await db.session.findMany({ where: { userId: user.id, revokedAt: null } });
    expect(active.map((s) => s.id)).toEqual([keep.id]);
  });
});

describe("rate limiting", () => {
  it("allows up to the limit, then blocks", async () => {
    const key = `test:${runId}:login`;
    for (let i = 0; i < 3; i++) await enforceRateLimit(key, 3, 60);
    await expect(enforceRateLimit(key, 3, 60)).rejects.toBeInstanceOf(RateLimitError);
  });
});

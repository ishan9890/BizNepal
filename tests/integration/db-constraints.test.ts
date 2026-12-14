/**
 * These tests try to save BAD data and expect PostgreSQL to refuse it.
 * They prove the CHECK constraints and unique rules from Lesson 2 really work.
 * Nothing is written: every attempt is rejected by the database.
 *
 * Needs: a migrated and seeded database (npm run db:reset).
 */
import { afterAll, describe, expect, it } from "vitest";
import { testDb as db } from "../helpers/db";

afterAll(() => db.$disconnect());

async function anyVariant() {
  return db.productVariant.findFirstOrThrow({ include: { inventory: true } });
}

describe("database safety rules", () => {
  it("refuses negative stock", async () => {
    const v = await anyVariant();
    await expect(
      db.inventory.update({ where: { variantId: v.id }, data: { quantity: -1 } }),
    ).rejects.toThrow();
  });

  it("refuses a sale price that is not below the normal price", async () => {
    const v = await anyVariant();
    await expect(
      db.productVariant.update({ where: { id: v.id }, data: { salePrice: v.price } }),
    ).rejects.toThrow();
  });

  it("refuses a review rating outside 1-5", async () => {
    const review = await db.review.findFirstOrThrow();
    await expect(db.review.update({ where: { id: review.id }, data: { rating: 6 } })).rejects.toThrow();
  });

  it("refuses an order whose grand total doesn't add up", async () => {
    const order = await db.order.findFirstOrThrow();
    await expect(
      db.order.update({ where: { id: order.id }, data: { grandTotal: order.grandTotal - 100 } }),
    ).rejects.toThrow();
  });

  it("refuses a mixed-case email", async () => {
    const user = await db.user.findFirstOrThrow();
    await expect(
      db.user.update({ where: { id: user.id }, data: { email: "Sita@BizNepal.test" } }),
    ).rejects.toThrow();
  });

  it("refuses a second default address for the same user", async () => {
    const address = await db.address.findFirstOrThrow({ where: { isDefault: true } });
    const { id, createdAt, updatedAt, ...copy } = address;
    void id; void createdAt; void updatedAt;
    await expect(db.address.create({ data: { ...copy, label: "Copy" } })).rejects.toThrow();
  });

  it("refuses the same variant twice in one cart (quantity goes up instead)", async () => {
    const item = await db.cartItem.findFirstOrThrow();
    await expect(
      db.cartItem.create({ data: { cartId: item.cartId, variantId: item.variantId, quantity: 1 } }),
    ).rejects.toThrow();
  });
});

describe("seed data", () => {
  it("has enough data to demo every feature", async () => {
    expect(await db.category.count()).toBeGreaterThanOrEqual(5);
    expect(await db.product.count({ where: { status: "ACTIVE" } })).toBeGreaterThanOrEqual(30);
    expect(await db.order.count()).toBeGreaterThan(0);
    expect(await db.review.count()).toBeGreaterThan(0);
    expect(await db.coupon.count()).toBeGreaterThan(0);
  });

  it("stores no plain-text passwords", async () => {
    const users = await db.user.findMany({ select: { passwordHash: true } });
    for (const u of users) expect(u.passwordHash.startsWith("$argon2id$")).toBe(true);
  });

  it("has exactly one admin, and every other user is a customer", async () => {
    expect(await db.user.count({ where: { role: { name: "ADMIN" } } })).toBe(1);
    expect(await db.user.count({ where: { role: { name: { notIn: ["ADMIN", "CUSTOMER"] } } } })).toBe(0);
  });
});

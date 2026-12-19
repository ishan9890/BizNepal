/**
 * Seed script: fills an EMPTY development database with realistic demo data.
 *
 * Run:  npx prisma db seed     (also runs automatically after `prisma migrate reset`)
 *
 * Safety:
 * - It wipes every table first, so it refuses to run when NODE_ENV=production.
 * - No plain-text passwords are stored: the demo passwords come from .env and are
 *   hashed with Argon2id before saving. See .env.example for the demo logins.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { lowestPrice, rupeesToPaisa } from "../src/lib/utils/money";
import { CATEGORIES, PRODUCTS } from "./seed-data";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to seed: NODE_ENV is production and seeding deletes all data.");
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD;

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY);

/** Delete everything, children first. TRUNCATE ... CASCADE does it in one statement. */
async function wipe() {
  const tables = [
    "AuditLog", "Notification", "Review", "CouponUsage", "Coupon", "PaymentEvent", "Payment",
    "Shipment", "OrderItem", "Order", "WishlistItem", "Wishlist", "CartItem", "Cart", "Inventory",
    "ProductVariant", "ProductImage", "Product", "Category", "Address", "EmailToken", "Session",
    "User", "Role",
  ];
  await prisma.$executeRawUnsafe(
    `TRUNCATE TABLE ${tables.map((t) => `"${t}"`).join(", ")} RESTART IDENTITY CASCADE`,
  );
}

async function seedUsers() {
  if (!ADMIN_PASSWORD || !CUSTOMER_PASSWORD) {
    throw new Error("Set SEED_ADMIN_PASSWORD and SEED_CUSTOMER_PASSWORD in .env (see .env.example).");
  }
  const customerRole = await prisma.role.create({
    data: { name: "CUSTOMER", description: "Shops on the store" },
  });
  const adminRole = await prisma.role.create({
    data: { name: "ADMIN", description: "Manages the whole store" },
  });

  const adminHash = await hashPassword(ADMIN_PASSWORD);
  const customerHash = await hashPassword(CUSTOMER_PASSWORD);

  const admin = await prisma.user.create({
    data: {
      email: "admin@biznepal.test", name: "Store Admin", passwordHash: adminHash,
      roleId: adminRole.id, emailVerifiedAt: daysAgo(120),
    },
  });

  // `.test` is a reserved domain: these addresses can never belong to a real person.
  const people = [
    { email: "sita@biznepal.test", name: "Sita Shrestha", phone: "9841000001", district: "Kathmandu", municipality: "Kathmandu Metropolitan City", ward: 4, street: "Baluwatar, House 22", province: "Bagmati" },
    { email: "ram@biznepal.test", name: "Ram Thapa", phone: "9856000002", district: "Kaski", municipality: "Pokhara Metropolitan City", ward: 6, street: "Lakeside, Street 13", province: "Gandaki" },
    { email: "anjali@biznepal.test", name: "Anjali Rai", phone: "9842000003", district: "Morang", municipality: "Biratnagar Metropolitan City", ward: 9, street: "Traffic Chowk, near Big Mart", province: "Koshi" },
    { email: "bikash@biznepal.test", name: "Bikash Gurung", phone: "9801000004", district: "Lalitpur", municipality: "Lalitpur Metropolitan City", ward: 2, street: "Jhamsikhel, Lane 3", province: "Bagmati" },
  ];

  const customers = [];
  for (const [i, p] of people.entries()) {
    const user = await prisma.user.create({
      data: {
        email: p.email, name: p.name, phone: p.phone, passwordHash: customerHash,
        roleId: customerRole.id,
        // Bikash hasn't verified his email yet: useful for testing that flow.
        emailVerifiedAt: i === 3 ? null : daysAgo(90 - i * 10),
        createdAt: daysAgo(90 - i * 10),
        addresses: {
          create: {
            label: "Home", fullName: p.name, phone: p.phone, province: p.province,
            district: p.district, municipality: p.municipality, ward: p.ward,
            street: p.street, isDefault: true,
          },
        },
        cart: { create: {} },
        wishlist: { create: {} },
      },
      include: { addresses: true, cart: true, wishlist: true },
    });
    customers.push(user);
  }
  return { admin, customers };
}

async function seedCatalogue() {
  const categoryIds = new Map<string, string>();
  for (const [position, c] of CATEGORIES.entries()) {
    const row = await prisma.category.create({
      data: {
        name: c.name, slug: c.slug, description: c.description, position,
        imageUrl: `/images/placeholders/${c.slug}.svg`,
      },
    });
    categoryIds.set(c.slug, row.id);
  }

  for (const [index, p] of PRODUCTS.entries()) {
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    await prisma.product.create({
      data: {
        name: p.name, slug, description: p.description, brand: p.brand,
        status: p.status ?? "ACTIVE", isFeatured: p.featured ?? false,
        categoryId: categoryIds.get(p.category)!,
        minPrice: lowestPrice(
          p.variants.map((v) => ({ price: rupeesToPaisa(v.price), salePrice: v.salePrice ? rupeesToPaisa(v.salePrice) : null })),
        ),
        createdAt: daysAgo(60 - index), // spread out so "newest" sorting is meaningful
        images: {
          create: [{ url: `/images/placeholders/${p.category}.svg`, alt: p.name, position: 0 }],
        },
        variants: {
          create: p.variants.map((v, position) => ({
            sku: `${slug.slice(0, 24).toUpperCase()}-${position + 1}`,
            name: v.name, size: v.size, color: v.color, position,
            price: rupeesToPaisa(v.price),
            salePrice: v.salePrice ? rupeesToPaisa(v.salePrice) : null,
            weightGrams: v.weightGrams,
            inventory: { create: { quantity: v.stock } },
          })),
        },
      },
    });
  }
}

async function seedCoupons() {
  const welcome = await prisma.coupon.create({
    data: {
      code: "WELCOME10", description: "10% off your first order (max Rs 1,000)",
      type: "PERCENTAGE", value: 10, maxDiscount: rupeesToPaisa(1000), perCustomerLimit: 1,
    },
  });
  await prisma.coupon.createMany({
    data: [
      {
        code: "DASHAIN500", description: "Rs 500 off orders over Rs 5,000",
        type: "FIXED", value: rupeesToPaisa(500), minSubtotal: rupeesToPaisa(5000),
        startsAt: daysAgo(10), expiresAt: new Date(Date.now() + 30 * DAY), usageLimit: 200,
      },
      {
        code: "TIHAR15", description: "15% off, Tihar sale (expired)",
        type: "PERCENTAGE", value: 15, maxDiscount: rupeesToPaisa(2000),
        startsAt: daysAgo(60), expiresAt: daysAgo(30),
      },
      {
        code: "FREESHIP", description: "Rs 150 off: covers standard shipping",
        type: "FIXED", value: rupeesToPaisa(150), usageLimit: 1, usedCount: 1, // used up
      },
    ],
  });
  return { welcome };
}

const SHIPPING_FEES = { STANDARD: rupeesToPaisa(150), EXPRESS: rupeesToPaisa(300), PICKUP: 0 } as const;

type Line = { sku: string; quantity: number };
type SeedCustomer = Awaited<ReturnType<typeof seedUsers>>["customers"][number];

/**
 * Creates one historical order with everything a real one would have.
 * Real checkout (Lesson 7) does this inside a transaction with stock locks;
 * the seed runs alone, so it can be simpler.
 */
async function createOrder(opts: {
  number: number; customer: SeedCustomer; lines: Line[]; status: "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  daysAgo: number; method?: keyof typeof SHIPPING_FEES; couponId?: string; couponPercent?: number;
  couponCap?: number;
}) {
  const method = opts.method ?? "STANDARD";
  const variants = await prisma.productVariant.findMany({
    where: { sku: { in: opts.lines.map((l) => l.sku) } },
    include: { product: true },
  });
  const items = opts.lines.map((l) => {
    const v = variants.find((x) => x.sku === l.sku);
    if (!v) throw new Error(`Unknown SKU in seed: ${l.sku}`);
    const unitPrice = v.salePrice ?? v.price;
    return {
      variantId: v.id, productId: v.productId, productName: v.product.name, variantName: v.name,
      sku: v.sku, unitPrice, quantity: l.quantity, lineTotal: unitPrice * l.quantity,
    };
  });
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const discountTotal = opts.couponPercent
    ? Math.min(Math.floor((subtotal * opts.couponPercent) / 100), opts.couponCap ?? Infinity)
    : 0;
  const shippingTotal = SHIPPING_FEES[method];
  const grandTotal = subtotal - discountTotal + shippingTotal;
  const address = opts.customer.addresses[0];
  const createdAt = daysAgo(opts.daysAgo);
  const delivered = opts.status === "DELIVERED";
  const shipped = delivered || opts.status === "SHIPPED";

  const order = await prisma.order.create({
    data: {
      orderNumber: `BN-2026-${String(opts.number).padStart(6, "0")}`,
      idempotencyKey: `seed-${opts.number}`,
      userId: opts.customer.id, status: opts.status, createdAt,
      shipFullName: address.fullName, shipPhone: address.phone, shipProvince: address.province,
      shipDistrict: address.district, shipMunicipality: address.municipality,
      shipWard: address.ward, shipStreet: address.street, shippingMethod: method,
      subtotal, discountTotal, shippingTotal, taxTotal: 0, grandTotal,
      couponId: opts.couponId,
      cancelledAt: opts.status === "CANCELLED" ? daysAgo(opts.daysAgo - 1) : null,
      cancelReason: opts.status === "CANCELLED" ? "Customer changed their mind" : null,
      items: { create: items },
      // COD: money is only "PAID" once the courier has collected the cash.
      payments: {
        create: {
          provider: "CASH_ON_DELIVERY", amount: grandTotal,
          status: delivered ? "PAID" : opts.status === "CANCELLED" ? "CANCELLED" : "PENDING",
          verifiedAt: delivered ? daysAgo(opts.daysAgo - 4) : null,
        },
      },
      shipment: {
        create: {
          status: delivered ? "DELIVERED" : shipped ? "IN_TRANSIT" : "PENDING",
          carrier: shipped ? "Pathao Parcel" : null,
          trackingNumber: shipped ? `PTH${100000 + opts.number}` : null,
          shippedAt: shipped ? daysAgo(opts.daysAgo - 1) : null,
          deliveredAt: delivered ? daysAgo(opts.daysAgo - 4) : null,
        },
      },
    },
    include: { items: true },
  });

  if (opts.couponId) {
    await prisma.couponUsage.create({
      data: { couponId: opts.couponId, userId: opts.customer.id, orderId: order.id, createdAt },
    });
    await prisma.coupon.update({ where: { id: opts.couponId }, data: { usedCount: { increment: 1 } } });
  }

  // Stock leaves the shelf for every order that wasn't cancelled.
  if (opts.status !== "CANCELLED") {
    for (const item of items) {
      await prisma.inventory.update({
        where: { variantId: item.variantId },
        data: { quantity: { decrement: item.quantity } },
      });
      await prisma.product.update({
        where: { id: item.productId },
        data: { soldCount: { increment: item.quantity } },
      });
    }
  }

  await prisma.notification.create({
    data: {
      userId: opts.customer.id, type: "ORDER_PLACED", createdAt,
      title: `Order ${order.orderNumber} received`,
      body: "Thank you! We'll let you know when it ships.",
      link: `/account/orders/${order.orderNumber}`, readAt: delivered ? createdAt : null,
    },
  });
  return order;
}

async function seedOrdersAndReviews(customers: SeedCustomer[], welcomeCouponId: string) {
  const [sita, ram, anjali] = customers;
  const sku = (name: string, n = 1) =>
    `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 24).toUpperCase()}-${n}`;

  const o1 = await createOrder({
    number: 1, customer: sita, status: "DELIVERED", daysAgo: 40,
    lines: [{ sku: sku("Ilam Golden Tips Black Tea", 2), quantity: 2 }, { sku: sku("Copper Water Bottle"), quantity: 1 }],
  });
  const o2 = await createOrder({
    number: 2, customer: sita, status: "DELIVERED", daysAgo: 20, method: "EXPRESS",
    lines: [{ sku: sku("Pure Pashmina Shawl"), quantity: 1 }, { sku: sku("Timur Sichuan Pepper", 2), quantity: 2 }],
  });
  const o3 = await createOrder({
    number: 3, customer: anjali, status: "DELIVERED", daysAgo: 15,
    couponId: welcomeCouponId, couponPercent: 10, couponCap: rupeesToPaisa(1000),
    lines: [{ sku: sku("Hand-Hammered Singing Bowl", 2), quantity: 1 }, { sku: sku("Juniper Incense Sticks"), quantity: 3 }],
  });
  await createOrder({
    number: 4, customer: ram, status: "SHIPPED", daysAgo: 3,
    lines: [{ sku: sku("Gulmi Arabica Coffee Beans"), quantity: 2 }, { sku: sku("Lokta Paper Journal", 2), quantity: 1 }],
  });
  await createOrder({
    number: 5, customer: ram, status: "PENDING", daysAgo: 0,
    lines: [{ sku: sku("Seabuckthorn Face Oil"), quantity: 1 }],
  });
  await createOrder({
    number: 6, customer: anjali, status: "CANCELLED", daysAgo: 8,
    lines: [{ sku: sku("Himalayan Salt Lamp"), quantity: 1 }],
  });

  // Reviews: only for delivered order lines (verified purchases).
  const reviews = [
    { order: o1, idx: 0, user: sita, rating: 5, title: "Best tea I've had outside Ilam", body: "Lovely golden tips, very fresh. The 100 g pack lasts me about a month." },
    { order: o1, idx: 1, user: sita, rating: 4, title: "Solid bottle", body: "Good quality copper and it doesn't leak. Polish it with lemon and salt now and then." },
    { order: o2, idx: 0, user: sita, rating: 5, title: "Real pashmina", body: "So soft and warm. The maroon is deep and rich, just like the photo." },
    { order: o3, idx: 0, user: anjali, rating: 5, title: "Beautiful sound", body: "It rings for a long time. It arrived well packed." },
    { order: o3, idx: 1, user: anjali, rating: 3, body: "Nice smell, but a bit smoky for a small flat.", status: "PENDING" as const },
  ];
  for (const r of reviews) {
    const item = r.order.items[r.idx];
    await prisma.review.create({
      data: {
        productId: item.productId, userId: r.user.id, orderItemId: item.id, rating: r.rating,
        title: r.title, body: r.body, status: r.status ?? "APPROVED",
        moderatedAt: r.status ? null : new Date(),
      },
    });
  }

  // Recalculate each product's rating from its APPROVED reviews only.
  const stats = await prisma.review.groupBy({
    by: ["productId"], where: { status: "APPROVED" },
    _avg: { rating: true }, _count: { _all: true },
  });
  for (const s of stats) {
    await prisma.product.update({
      where: { id: s.productId },
      data: { averageRating: Math.round((s._avg.rating ?? 0) * 10) / 10, reviewCount: s._count._all },
    });
  }
}

async function seedExtras(admin: { id: string }, customers: SeedCustomer[]) {
  const [sita, ram] = customers;
  const pick = (slug: string) => prisma.product.findUniqueOrThrow({ where: { slug }, include: { variants: true } });
  const bowl = await pick("mandala-thangka-painting");
  const honey = await pick("wild-cliff-honey");
  const jacket = await pick("allo-nettle-fibre-jacket");

  await prisma.wishlistItem.createMany({
    data: [
      { wishlistId: sita.wishlist!.id, productId: bowl.id },
      { wishlistId: sita.wishlist!.id, productId: jacket.id },
    ],
  });
  await prisma.cartItem.create({
    data: { cartId: ram.cart!.id, variantId: honey.variants[1].id, quantity: 1 },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id, action: "order.status_change", entityType: "Order",
      entityId: "BN-2026-000004", metadata: { from: "CONFIRMED", to: "SHIPPED" },
    },
  });
}

async function main() {
  console.log("Seeding database...");
  await wipe();
  const { admin, customers } = await seedUsers();
  await seedCatalogue();
  const { welcome } = await seedCoupons();
  await seedOrdersAndReviews(customers, welcome.id);
  await seedExtras(admin, customers);

  const counts = {
    categories: await prisma.category.count(),
    products: await prisma.product.count(),
    variants: await prisma.productVariant.count(),
    users: await prisma.user.count(),
    orders: await prisma.order.count(),
    reviews: await prisma.review.count(),
    coupons: await prisma.coupon.count(),
  };
  console.table(counts);
  console.log("Done. Demo logins are listed in .env.example (admin@biznepal.test, sita@biznepal.test, ...).");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

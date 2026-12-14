# Database

PostgreSQL, managed with Prisma ORM. The schema lives in `prisma/schema.prisma`;
migrations in `prisma/migrations/`; demo data in `prisma/seed.ts` + `prisma/seed-data.ts`.

## Commands

| Command | What it does |
|---|---|
| `npm run db:migrate` | Create a migration from schema changes and apply it (development) |
| `npx prisma generate` | Regenerate the TypeScript client after the schema changes (Prisma 7 no longer does this automatically) |
| `npm run db:seed` | Wipe the dev database and load demo data |
| `npm run db:reset` | Drop everything, re-apply all migrations, then seed |
| `npm run db:studio` | Open Prisma Studio, a spreadsheet-like browser for your data |
| `npx prisma migrate deploy` | Apply pending migrations in production (never creates new ones) |

## House rules

- **Money is `Int` paisa.** Rs 1 = 100 paisa. Never floats.
- **IDs are UUID v7**: unguessable, but sorted by creation time.
- **Every product has at least one variant.** Cart, orders and stock only deal with variants.
- **Orders keep snapshots.** Address, product name, SKU and price are copied into the order, so history never changes.
- **CHECK constraints** (see the end of `prisma/migrations/*_init/migration.sql`) make PostgreSQL itself reject impossible data: negative stock, a sale price above the price, a rating of 6, totals that don't add up.

## Entity relationship diagram

```mermaid
erDiagram
    Role ||--o{ User : "assigned to"
    User ||--o{ Session : "logs in with"
    User ||--o{ EmailToken : "receives"
    User ||--o{ Address : "saves"
    User ||--o| Cart : "has"
    User ||--o| Wishlist : "has"
    User ||--o{ Order : "places"
    User ||--o{ Review : "writes"
    User ||--o{ Notification : "gets"
    User ||--o{ AuditLog : "acts in"
    User ||--o{ CouponUsage : "uses"

    Category ||--o{ Category : "contains"
    Category ||--o{ Product : "groups"
    Product ||--o{ ProductImage : "shown by"
    Product ||--|{ ProductVariant : "sold as"
    ProductVariant ||--o| Inventory : "stocked in"
    Product ||--o{ Review : "rated in"
    Product ||--o{ WishlistItem : "saved in"

    Cart ||--o{ CartItem : "holds"
    ProductVariant ||--o{ CartItem : "added as"
    Wishlist ||--o{ WishlistItem : "holds"

    Order ||--|{ OrderItem : "contains"
    ProductVariant |o--o{ OrderItem : "bought as"
    Order ||--o{ Payment : "paid by"
    Order ||--o| Shipment : "shipped as"
    Coupon |o--o{ Order : "discounts"
    Coupon ||--o{ CouponUsage : "tracked by"
    Order ||--o| CouponUsage : "records"
    OrderItem ||--o| Review : "proves purchase for"
```

Read `||--o{` as "one ... to zero or more", `||--|{` as "one ... to one or more", `||--o|` as "one ... to zero or one".
`PaymentEvent` stands alone: it records every payment callback once, to block duplicates.

## Tables

| Table | Purpose |
|---|---|
| Role | CUSTOMER or ADMIN. Registration always assigns CUSTOMER; only an admin can change roles. |
| User | An account. Stores an Argon2id `passwordHash`, never the password. `status` can suspend a user. |
| Session | One logged-in browser. Stores a hash of the cookie token. Revoke = log out. |
| EmailToken | Single-use links for email verification and password reset. Hash only, with expiry. |
| Address | Saved Nepali addresses (province, district, municipality, ward). At most one default per user. |
| Category | Product groups, optionally nested (`parentId`). `slug` is used in URLs. |
| Product | What a customer sees. Holds cached `averageRating`, `reviewCount`, `soldCount` for fast sorting. |
| ProductImage | Image URLs (Cloudinary later), ordered by `position`. |
| ProductVariant | A buyable version (size/colour/weight) with its own `sku`, `price` and optional `salePrice`. |
| Inventory | Stock per variant: `quantity` on the shelf, `reserved` for unpaid online orders. |
| Cart / CartItem | The server-side cart. No prices stored: always read live. |
| Wishlist / WishlistItem | Saved products. |
| Order | A placed order with a snapshot of the address and server-calculated totals. `idempotencyKey` blocks double submits. |
| OrderItem | One line of an order, with a snapshot of name, SKU and price. |
| Payment | One payment attempt (COD, Khalti, eSewa) and what the provider confirmed. |
| PaymentEvent | Every provider callback, unique by event key, so duplicates are ignored. |
| Shipment | Courier, tracking number and delivery status for an order. |
| Coupon | Percentage or fixed discounts with dates, minimum spend and usage limits. |
| CouponUsage | Who used which coupon on which order; enforces per-customer limits. |
| Review | 1-5 stars, tied to the order line that proves the purchase. Moderated before showing. |
| Notification | In-app messages (order placed, shipped...), and whether the email went out. |
| AuditLog | Who changed what, when, for sensitive admin actions. |

## Delete behaviour

| Rule | Used where | Meaning |
|---|---|---|
| Cascade | Session, Address, CartItem, OrderItem... | Delete the parent and these go with it |
| Restrict | User→Order, Category→Product, Role→User | Refuse to delete the parent while children exist |
| SetNull | OrderItem→Variant, Order→Coupon, AuditLog→actor | Keep the child, clear the link |

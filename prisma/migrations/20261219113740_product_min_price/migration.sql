-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "minPrice" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "Product_status_minPrice_idx" ON "Product"("status", "minPrice");

-- Backfill: the cheapest price a customer pays today (sale price when there is one)
-- across each product's active variants. Products with no active variant keep 0.
UPDATE "Product" p
SET "minPrice" = v.min_price
FROM (
  SELECT "productId", MIN(COALESCE("salePrice", "price")) AS min_price
  FROM "ProductVariant"
  WHERE "isActive" = true
  GROUP BY "productId"
) v
WHERE v."productId" = p."id";

-- DropForeignKey
ALTER TABLE "OrderItem"
DROP CONSTRAINT "OrderItem_orderId_fkey";

-- AddForeignKey
ALTER TABLE "OrderItem"
ADD CONSTRAINT "OrderItem_orderId_fkey"
FOREIGN KEY ("orderId")
REFERENCES "Order"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx"
ON "OrderItem"("orderId");

-- CreateIndex
CREATE INDEX "OrderItem_productId_idx"
ON "OrderItem"("productId");

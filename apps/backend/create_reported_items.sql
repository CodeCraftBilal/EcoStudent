CREATE TABLE IF NOT EXISTS "reported_items" (
    "reportid" SERIAL NOT NULL,
    "productid" INTEGER NOT NULL,
    "reporterid" INTEGER NOT NULL,
    "reason" VARCHAR(500) NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'Pending',
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reported_items_pkey" PRIMARY KEY ("reportid")
);

-- Drop constraints if they exist just in case
ALTER TABLE "reported_items" DROP CONSTRAINT IF EXISTS "reported_items_productid_fkey";
ALTER TABLE "reported_items" DROP CONSTRAINT IF EXISTS "reported_items_reporterid_fkey";

ALTER TABLE "reported_items" ADD CONSTRAINT "reported_items_productid_fkey" FOREIGN KEY ("productid") REFERENCES "product"("productid") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "reported_items" ADD CONSTRAINT "reported_items_reporterid_fkey" FOREIGN KEY ("reporterid") REFERENCES "users"("userid") ON DELETE CASCADE ON UPDATE CASCADE;

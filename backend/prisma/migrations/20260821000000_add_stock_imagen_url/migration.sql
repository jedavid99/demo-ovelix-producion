-- AlterTable
ALTER TABLE "StockItem" ADD COLUMN "imagen_url" TEXT;

-- AlterTable
ALTER TABLE "BusinessInfo" ADD COLUMN "margen_porcentaje" DECIMAL(5,2) NOT NULL DEFAULT 30;

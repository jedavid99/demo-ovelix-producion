-- AlterTable
ALTER TABLE "StandaloneBudget" ADD COLUMN "incluye_iva" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "StandaloneBudget" ADD COLUMN "iva_porcentaje" DECIMAL(5,2) NOT NULL DEFAULT 0;

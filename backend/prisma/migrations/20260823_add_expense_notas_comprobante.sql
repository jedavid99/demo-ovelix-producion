-- Add notas and numero_comprobante to Expense table
ALTER TABLE "Expense" ADD COLUMN IF NOT EXISTS "notas" TEXT;
ALTER TABLE "Expense" ADD COLUMN IF NOT EXISTS "numero_comprobante" TEXT;

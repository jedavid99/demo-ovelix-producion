const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  await prisma.$executeRawUnsafe('ALTER TABLE "Supplier" ADD COLUMN IF NOT EXISTS "formas_pago" TEXT');
  console.log('done');
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());

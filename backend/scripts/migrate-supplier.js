const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const columns = [
    { name: 'cuit',     type: 'TEXT' },
    { name: 'ciudad',   type: 'TEXT' },
    { name: 'provincia',type: 'TEXT' },
    { name: 'notas',    type: 'TEXT' },
    { name: 'activo',   type: 'BOOLEAN', default: 'true' },
  ];

  for (const col of columns) {
    try {
      const defaultClause = col.default ? ` DEFAULT ${col.default}` : '';
      const nullable = col.default ? '' : ' NULL';
      await prisma.$executeRawUnsafe(
        `ALTER TABLE "Supplier" ADD COLUMN IF NOT EXISTS "${col.name}" ${col.type}${nullable}${defaultClause}`
      );
      console.log(`  ✓ Supplier.${col.name}`);
    } catch (e) {
      console.log(`  ~ Supplier.${col.name} (${e.message.slice(0, 60)})`);
    }
  }

  // Backfill activo
  await prisma.$executeRawUnsafe(`UPDATE "Supplier" SET "activo" = true WHERE "activo" IS NULL`);
  console.log('  ✓ Backfilled activo');

  console.log('Done');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());

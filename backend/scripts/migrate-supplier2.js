const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const columns = [
    { name: 'dni',            type: 'TEXT' },
    { name: 'codigo_postal',  type: 'TEXT' },
    { name: 'tipo_mercancia', type: 'TEXT' },
    { name: 'terminos_envio', type: 'TEXT' },
    { name: 'tiempo_entrega', type: 'TEXT' },
  ];

  for (const col of columns) {
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE "Supplier" ADD COLUMN IF NOT EXISTS "${col.name}" ${col.type}`);
      console.log(`  ✓ Supplier.${col.name}`);
    } catch (e) {
      console.log(`  ~ Supplier.${col.name} (${e.message.slice(0, 60)})`);
    }
  }

  console.log('Done');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());

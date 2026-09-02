import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixClientIds() {
  console.log('🔍 Buscando clientes con IDs no-UUID...');

  // 1. Find clients with invalid IDs
  const invalidClients = await prisma.$queryRawUnsafe<any[]>(
    `SELECT id, nombre_completo, telefono 
     FROM "Client" 
     WHERE id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'`
  );

  if (invalidClients.length === 0) {
    console.log('✅ No hay clientes con IDs inválidos. Todo limpio.');
    return;
  }

  console.log(`⚠️  Encontrados ${invalidClients.length} clientes con IDs inválidos:`);
  invalidClients.forEach(c => console.log(`   - ${c.id} → ${c.nombre_completo}`));

  // 2. Create mapping table
  console.log('\n📝 Creando mapeo de IDs...');
  await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS temp_client_id_mapping`);
  await prisma.$executeRawUnsafe(`
    CREATE TEMPORARY TABLE temp_client_id_mapping (
      old_id TEXT,
      new_id UUID DEFAULT gen_random_uuid()
    )
  `);

  // 3. Insert mapping
  await prisma.$executeRawUnsafe(`
    INSERT INTO temp_client_id_mapping (old_id)
    SELECT id FROM "Client"
    WHERE id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  `);

  // 4. Show mapping
  const mapping = await prisma.$queryRawUnsafe<any[]>(
    `SELECT m.old_id, m.new_id::text AS new_id, c.nombre_completo
     FROM temp_client_id_mapping m
     JOIN "Client" c ON c.id = m.old_id`
  );
  console.log('\n📋 Mapeo:');
  mapping.forEach(m => console.log(`   ${m.old_id} → ${m.new_id} (${m.nombre_completo})`));

  // 5. Update references
  console.log('\n🔄 Actualizando referencias...');

  // Disable foreign key checks temporarily
  await prisma.$executeRawUnsafe(`SET session_replication_role = 'replica';`);

  const repairsUpdated = await prisma.$executeRawUnsafe(`
    UPDATE "Repair" SET cliente_id = m.new_id::text
    FROM temp_client_id_mapping m WHERE "Repair".cliente_id = m.old_id
  `);
  console.log(`   ✓ repairs: ${repairsUpdated} filas actualizadas`);

  const whatsappUpdated = await prisma.$executeRawUnsafe(`
    UPDATE "MensajeWhatsapp" SET cliente_id = m.new_id::text
    FROM temp_client_id_mapping m WHERE "MensajeWhatsapp".cliente_id = m.old_id
  `);
  console.log(`   ✓ mensajes_whatsapp: ${whatsappUpdated} filas actualizadas`);

  const reviewsUpdated = await prisma.$executeRawUnsafe(`
    UPDATE "Review" SET cliente_id = m.new_id::text
    FROM temp_client_id_mapping m WHERE "Review".cliente_id = m.old_id
  `);
  console.log(`   ✓ reviews: ${reviewsUpdated} filas actualizadas`);

  // 6. Update client IDs
  console.log('\n🔄 Actualizando IDs de clientes...');
  const clientsUpdated = await prisma.$executeRawUnsafe(`
    UPDATE "Client" SET id = m.new_id::text
    FROM temp_client_id_mapping m WHERE "Client".id = m.old_id
  `);
  console.log(`   ✓ clients: ${clientsUpdated} filas actualizadas`);

  // Re-enable foreign key checks
  await prisma.$executeRawUnsafe(`SET session_replication_role = 'origin';`);

  // 7. Verify
  console.log('\n🔍 Verificando...');
  const remaining = await prisma.$queryRawUnsafe<any[]>(
    `SELECT COUNT(*)::int AS count FROM "Client"
     WHERE id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'`
  );
  
  if (remaining[0].count === 0) {
    console.log('✅ ¡Migración exitosa! Todos los IDs son UUIDs válidos.');
  } else {
    console.log(`❌ ERROR: Aún hay ${remaining[0].count} clientes con IDs inválidos.`);
  }

  // 8. Cleanup
  await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS temp_client_id_mapping`);
  
  await prisma.$disconnect();
}

fixClientIds().catch(console.error);

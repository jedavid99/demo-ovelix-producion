-- ============================================================
-- MIGRACIÓN: Convertir IDs de clientes no-UUID a UUIDs válidos
-- Fecha: 2026-08-30
-- Descripción: Actualiza clientes con IDs custom (client-emp1-1)
--              a UUIDs válidos y actualiza todas las referencias.
-- ============================================================

-- 1. Verificar cuántos clientes afectados hay
SELECT id, nombre_completo, telefono, estado
FROM clients
WHERE id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';

-- 2. Crear tabla temporal con mapeo de IDs viejos → nuevos
CREATE TEMPORARY TABLE client_id_mapping (
    old_id TEXT,
    new_id UUID DEFAULT gen_random_uuid()
);

-- 3. Insertar clientes con IDs no-UUID
INSERT INTO client_id_mapping (old_id)
SELECT id
FROM clients
WHERE id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';

-- 4. Verificar el mapeo
SELECT m.old_id, m.new_id::text AS new_id, c.nombre_completo
FROM client_id_mapping m
JOIN clients c ON c.id = m.old_id;

-- 5. Actualizar referencias en Repair
UPDATE repairs r
SET cliente_id = m.new_id::text
FROM client_id_mapping m
WHERE r.cliente_id = m.old_id;

-- 6. Actualizar referencias en StandaloneBudget
UPDATE standalone_budgets sb
SET cliente_id = m.new_id::text
FROM client_id_mapping m
WHERE sb.cliente_id = m.old_id;

-- 7. Actualizar referencias en MensajeWhatsapp
UPDATE mensajes_whatsapp mw
SET cliente_id = m.new_id::text
FROM client_id_mapping m
WHERE mw.cliente_id = m.old_id;

-- 8. Actualizar referencias en Review
UPDATE reviews rev
SET cliente_id = m.new_id::text
FROM client_id_mapping m
WHERE rev.cliente_id = m.old_id;

-- 9. Actualizar el ID del cliente
UPDATE clients c
SET id = m.new_id::text
FROM client_id_mapping m
WHERE c.id = m.old_id;

-- 10. Verificar que no queden IDs inválidos
SELECT COUNT(*) AS remaining_invalid_ids
FROM clients
WHERE id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';

-- 11. Verificar integridad referencial
SELECT 'Repairs with invalid client_id' AS check_name, COUNT(*) AS count
FROM repairs r
LEFT JOIN clients c ON c.id = r.cliente_id
WHERE c.id IS NULL
UNION ALL
SELECT 'Budgets with invalid client_id', COUNT(*)
FROM standalone_budgets sb
LEFT JOIN clients c ON c.id = sb.cliente_id
WHERE c.id IS NULL
UNION ALL
SELECT 'WhatsApp messages with invalid client_id', COUNT(*)
FROM mensajes_whatsapp mw
LEFT JOIN clients c ON c.id = mw.cliente_id
WHERE c.id IS NULL
UNION ALL
SELECT 'Reviews with invalid client_id', COUNT(*)
FROM reviews rev
LEFT JOIN clients c ON c.id = rev.cliente_id
WHERE c.id IS NULL;

-- 12. Limpiar tabla temporal
DROP TABLE IF EXISTS client_id_mapping;

-- ============================================================
-- FIN DE MIGRACIÓN
-- ============================================================

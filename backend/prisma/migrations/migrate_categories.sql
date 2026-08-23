-- Migración: Mapear categorías viejas a las nuevas categorías de repuestos
-- Ejecutar en: Supabase SQL Editor

-- ============================================================
-- 1. Pantallas / Screens / Módulos → smartphones-tablets
-- ============================================================
UPDATE "StockItem"
SET categoria = 'smartphones-tablets'
WHERE categoria IN (
  'pantallas', 'Pantallas', 'screens',
  'pantallas-y-modulos', 'pantallas y modulos'
);

-- ============================================================
-- 2. Baterías / Batteries → smartphones-tablets
-- ============================================================
UPDATE "StockItem"
SET categoria = 'smartphones-tablets'
WHERE categoria IN (
  'baterias', 'Baterías', 'batteries'
);

-- ============================================================
-- 3. Módulo / Flex → smartphones-tablets (componentes internos)
-- ============================================================
UPDATE "StockItem"
SET categoria = 'smartphones-tablets'
WHERE categoria IN (
  'modulo', 'flex', 'componentes', 'modulos'
);

-- ============================================================
-- 4. Cámaras / Cameras → smartphones-tablets
-- ============================================================
UPDATE "StockItem"
SET categoria = 'smartphones-tablets'
WHERE categoria IN (
  'camaras', 'Cámaras', 'cameras'
);

-- ============================================================
-- 5. Puertos de carga / Charging ports → smartphones-tablets
-- ============================================================
UPDATE "StockItem"
SET categoria = 'smartphones-tablets'
WHERE categoria IN (
  'puertos de carga', 'charging-ports', 'puertos'
);

-- ============================================================
-- 6. Placas / Mainboards → pc-notebooks
-- ============================================================
UPDATE "StockItem"
SET categoria = 'pc-notebooks'
WHERE categoria IN (
  'placas', 'Placas', 'placa', 'mainboards'
);

-- ============================================================
-- 7. Cargador / Cables → cables-accesorios
-- ============================================================
UPDATE "StockItem"
SET categoria = 'cables-accesorios'
WHERE categoria IN (
  'cargador', 'cables', 'Cables'
);

-- ============================================================
-- 8. Accesorios / Accessories → cables-accesorios
-- ============================================================
UPDATE "StockItem"
SET categoria = 'cables-accesorios'
WHERE categoria IN (
  'accesorios', 'accessories'
);

-- ============================================================
-- 9. Herramientas / Consumibles / Insumos → herramientas-consumibles
-- ============================================================
UPDATE "StockItem"
SET categoria = 'herramientas-consumibles'
WHERE categoria IN (
  'herramientas', 'consumibles', 'Insumos'
);

-- ============================================================
-- 10. Repuestos genérico → componentes-electronicos (fallback)
-- ============================================================
UPDATE "StockItem"
SET categoria = 'componentes-electronicos'
WHERE categoria IN (
  'repuestos', 'Repuestos', 'general'
);

-- ============================================================
-- 11. Hardware / Software / Mantenimiento → componentes-electronicos
-- ============================================================
UPDATE "StockItem"
SET categoria = 'componentes-electronicos'
WHERE categoria IN (
  'Hardware', 'Software', 'Mantenimiento'
);

-- ============================================================
-- 12. Electrónica → componentes-electronicos
-- ============================================================
UPDATE "StockItem"
SET categoria = 'componentes-electronicos'
WHERE categoria = 'electrónica';

-- ============================================================
-- 13. Marcas → smartphones-tablets (por defecto)
-- ============================================================
UPDATE "StockItem"
SET categoria = 'smartphones-tablets'
WHERE categoria IN (
  'iphone', 'samsung', 'motorola', 'xiaomi'
);

-- ============================================================
-- 14. Consolas / Joysticks → consolas-joysticks
-- ============================================================
UPDATE "StockItem"
SET categoria = 'consolas-joysticks'
WHERE categoria IN (
  'consolas', 'joysticks', 'consolas-joysticks'
);

-- ============================================================
-- 15. Carcasas → smartphones-tablets
-- ============================================================
UPDATE "StockItem"
SET categoria = 'smartphones-tablets'
WHERE categoria IN (
  'Carcasas', 'carcasas'
);

-- ============================================================
-- Verificar resultado
-- ============================================================
SELECT categoria, COUNT(*) as total
FROM "StockItem"
GROUP BY categoria
ORDER BY total DESC;

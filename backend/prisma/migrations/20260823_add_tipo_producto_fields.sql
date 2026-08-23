-- Migración: Agregar tipo_producto, categoria_dispositivo, subcategoria_tecnica
-- Ejecutar en: Supabase SQL Editor

-- 1. Agregar columnas nuevas
ALTER TABLE "StockItem"
  ADD COLUMN tipo_producto VARCHAR(20) DEFAULT 'repuesto',
  ADD COLUMN categoria_dispositivo VARCHAR(50),
  ADD COLUMN subcategoria_tecnica VARCHAR(50);

-- 2. Mapear datos viejos a la nueva estructura
UPDATE "StockItem" SET
  tipo_producto = 'repuesto',
  categoria_dispositivo = CASE
    WHEN categoria IN ('smartphones-tablets','pantallas','Pantallas','screens','modulo','flex','componentes','camaras','Cámaras','cameras','puertos de carga','charging-ports','puertos','Carcasas','carcasas','baterias','Baterías','batteries','iphone','samsung','motorola','xiaomi')
      THEN 'smartphones'
    WHEN categoria IN ('pc-notebooks','placas','Placas','placa','mainboards')
      THEN 'pc-notebooks'
    WHEN categoria IN ('consolas-joysticks','consolas','joysticks')
      THEN 'consolas'
    WHEN categoria IN ('cables-accesorios','cargador','cables','Cables','accesorios','accessories')
      THEN 'accesorios'
    WHEN categoria IN ('herramientas-consumibles','herramientas','consumibles','Insumos')
      THEN 'accesorios'
    WHEN categoria IN ('componentes-electronicos','repuestos','Repuestos','general','Hardware','Software','Mantenimiento','electrónica')
      THEN 'smartphones'
    ELSE 'smartphones'
  END,
  subcategoria_tecnica = CASE
    WHEN categoria IN ('pantallas','Pantallas','screens') THEN 'pantallas'
    WHEN categoria IN ('baterias','Baterías','batteries') THEN 'baterias'
    WHEN categoria IN ('placas','Placas','placa','mainboards') THEN 'placas'
    WHEN categoria IN ('modulo','flex','componentes') THEN 'componentes'
    WHEN categoria IN ('camaras','Cámaras','cameras') THEN 'camaras'
    WHEN categoria IN ('puertos de carga','charging-ports','puertos') THEN 'conectores'
    WHEN categoria IN ('cargador','cables','Cables') THEN 'cables'
    WHEN categoria IN ('accesorios','accessories') THEN 'accesorios'
    WHEN categoria IN ('herramientas','consumibles','Insumos') THEN 'consumibles'
    ELSE 'componentes'
  END;

-- 3. Mapear tipo_producto para mercancía (items que son para venta, no reparación)
-- Los items con por_encargo = true o que tienen canal_venta con 'Mercado Libre' o 'Página web'
-- podrían ser mercancía — los dejamos como repuesto por defecto
-- El usuario puede cambiar manualmente después

-- 4. Verificar resultado
SELECT tipo_producto, categoria_dispositivo, subcategoria_tecnica, COUNT(*) as total
FROM "StockItem"
GROUP BY tipo_producto, categoria_dispositivo, subcategoria_tecnica
ORDER BY tipo_producto, total DESC;

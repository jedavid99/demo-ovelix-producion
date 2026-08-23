-- Purchase Orders tables
CREATE TABLE IF NOT EXISTS "PurchaseOrder" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  numero_orden TEXT NOT NULL,
  proveedor_id TEXT NOT NULL REFERENCES "Supplier"(id),
  empresa_id TEXT NOT NULL REFERENCES "Company"(id),
  fecha_emision TIMESTAMP(3) NOT NULL DEFAULT now(),
  fecha_entrega_estimada TIMESTAMP(3),
  fecha_entrega_real TIMESTAMP(3),
  estado TEXT NOT NULL DEFAULT 'pendiente',
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  iva DECIMAL(12,2) NOT NULL DEFAULT 0,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  notas TEXT,
  motivo_cancelacion TEXT,
  created_at TIMESTAMP(3) NOT NULL DEFAULT now(),
  updated_at TIMESTAMP(3) NOT NULL DEFAULT now(),
  UNIQUE(numero_orden, empresa_id)
);

CREATE INDEX IF NOT EXISTS "PurchaseOrder_empresa_id_idx" ON "PurchaseOrder"(empresa_id);
CREATE INDEX IF NOT EXISTS "PurchaseOrder_proveedor_id_idx" ON "PurchaseOrder"(proveedor_id);
CREATE INDEX IF NOT EXISTS "PurchaseOrder_estado_idx" ON "PurchaseOrder"(estado);

CREATE TABLE IF NOT EXISTS "PurchaseOrderItem" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  orden_compra_id TEXT NOT NULL REFERENCES "PurchaseOrder"(id) ON DELETE CASCADE,
  stock_item_id TEXT REFERENCES "StockItem"(id),
  nombre_producto TEXT NOT NULL,
  cantidad INTEGER NOT NULL DEFAULT 1,
  precio_unitario DECIMAL(10,2) NOT NULL DEFAULT 0,
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS "PurchaseOrderItem_orden_compra_id_idx" ON "PurchaseOrderItem"(orden_compra_id);
CREATE INDEX IF NOT EXISTS "PurchaseOrderItem_stock_item_id_idx" ON "PurchaseOrderItem"(stock_item_id);

CREATE TABLE IF NOT EXISTS "PurchaseOrderStatus" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  orden_compra_id TEXT NOT NULL REFERENCES "PurchaseOrder"(id) ON DELETE CASCADE,
  estado TEXT NOT NULL,
  fecha TIMESTAMP(3) NOT NULL DEFAULT now(),
  notas TEXT
);

CREATE INDEX IF NOT EXISTS "PurchaseOrderStatus_orden_compra_id_idx" ON "PurchaseOrderStatus"(orden_compra_id);

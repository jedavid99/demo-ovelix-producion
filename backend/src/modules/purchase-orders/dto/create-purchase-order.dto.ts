import { z } from 'zod';

const purchaseOrderItemSchema = z.object({
  id: z.string().optional(),
  stock_item_id: z.string().uuid().optional().nullable(),
  nombre_producto: z.string().min(1, 'Nombre del producto requerido'),
  cantidad: z.number().int().positive('La cantidad debe ser mayor a 0'),
  precio_unitario: z.number().positive('El precio debe ser mayor a 0'),
  subtotal: z.number().optional(),
});

export const createPurchaseOrderSchema = z.object({
  proveedor_id: z.string().uuid('ID de proveedor inválido'),
  fecha_entrega_estimada: z.string().optional().nullable(),
  notas: z.string().optional().nullable(),
  items: z.array(purchaseOrderItemSchema).min(1, 'Debe agregar al menos un producto'),
});

export type CreatePurchaseOrderDto = z.infer<typeof createPurchaseOrderSchema>;

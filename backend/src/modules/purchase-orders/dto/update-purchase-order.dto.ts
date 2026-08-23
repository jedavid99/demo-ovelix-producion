import { z } from 'zod';

export const updatePurchaseOrderSchema = z.object({
  fecha_entrega_estimada: z.string().optional().nullable(),
  fecha_entrega_real: z.string().optional().nullable(),
  estado: z.enum(['pendiente', 'enviada', 'recibida', 'cancelada']).optional(),
  notas: z.string().optional().nullable(),
  motivo_cancelacion: z.string().optional().nullable(),
  items: z.array(z.object({
    id: z.string().optional(),
    stock_item_id: z.string().uuid().optional().nullable(),
    nombre_producto: z.string().min(1),
    cantidad: z.number().int().positive(),
    precio_unitario: z.number().positive(),
    subtotal: z.number().optional(),
  })).optional(),
});

export type UpdatePurchaseOrderDto = z.infer<typeof updatePurchaseOrderSchema>;

import { z } from 'zod';

export const updateStockItemSchema = z.object({
  codigo: z.string().min(1).optional(),
  nombre: z.string().min(1).optional(),
  descripcion: z.string().optional(),
  categoria: z.string().optional(),
  tipo_producto: z.enum(['repuesto', 'mercancia', 'equipo']).optional(),
  categoria_dispositivo: z.string().optional(),
  subcategoria_tecnica: z.string().optional(),
  marca: z.string().optional(),
  modelo: z.string().optional(),
  imagen_url: z.string().url().optional().or(z.literal('')),
  canal_venta: z.array(z.string()).optional(),
  por_encargo: z.boolean().optional(),
  encargo_busqueda: z.string().optional(),
  precio_mayorista: z.number().positive().optional(),
  codigo_barras: z.string().optional(),
  stock_actual: z.number().int().optional(),
  stock_minimo: z.number().int().optional(),
  stock_maximo: z.number().int().optional(),
  costo_unitario: z.number().positive().optional(),
  precio_venta: z.number().positive().optional(),
  proveedor_id: z.string().uuid().optional(),
  ubicacion_almacen: z.string().optional(),
  estado: z.string().optional(),
  notas: z.string().optional(),
});

export type UpdateStockItemDto = z.infer<typeof updateStockItemSchema>;

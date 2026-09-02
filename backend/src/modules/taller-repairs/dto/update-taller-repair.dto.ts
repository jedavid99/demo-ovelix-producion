import { z } from 'zod';

export const updateTallerRepairSchema = z.object({
  numero_reparacion: z.string().optional(),
  cliente_nombre: z.string().optional(),
  cliente_telefono: z.string().optional(),
  cliente_dni: z.string().optional(),
  dispositivo: z.string().optional(),
  marca: z.string().optional(),
  modelo: z.string().optional(),
  problema_reportado: z.string().optional(),
  estado: z.string().optional(),
  prioridad: z.string().optional(),
  pagado: z.boolean().optional(),
  precio: z.number().optional(),
  descuento: z.number().optional(),
  tiene_garantia: z.boolean().optional(),
  garantia_meses: z.number().optional(),
  fecha_estimada: z.string().optional(),
  notas: z.string().optional(),
});

export type UpdateTallerRepairDto = z.infer<typeof updateTallerRepairSchema>;

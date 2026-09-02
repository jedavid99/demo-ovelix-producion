import { z } from 'zod';

export const createTallerRepairSchema = z.object({
  taller_id: z.string().uuid(),
  numero_reparacion: z.string().optional(),
  cliente_nombre: z.string().optional(),
  cliente_telefono: z.string().optional(),
  cliente_dni: z.string().optional(),
  dispositivo: z.string().min(1, 'El dispositivo es requerido'),
  marca: z.string().optional(),
  modelo: z.string().optional(),
  problema_reportado: z.string().min(1, 'El problema reportado es requerido'),
  estado: z.string().default('INGRESADO'),
  prioridad: z.string().default('BAJA'),
  pagado: z.boolean().default(false),
  precio: z.number().optional(),
  descuento: z.number().optional(),
  tiene_garantia: z.boolean().default(false),
  garantia_meses: z.number().optional(),
  fecha_ingreso: z.string().optional(),
  fecha_estimada: z.string().optional(),
  notas: z.string().optional(),
});

export type CreateTallerRepairDto = z.infer<typeof createTallerRepairSchema>;

import { z } from 'zod';

const ESTADOS_PERMITIDOS_CREACION = [
  'INGRESADO',
  'PRESUPUESTADO_ESPERANDO_OK',
  'EN_COLA_DIAGNOSTICO',
] as const;

export const createRepairSchema = z.object({
  cliente_id: z.string().min(1, 'El cliente es requerido'),
  categoria_dispositivo: z.string().optional(),
  dispositivo: z.string().min(1, 'El dispositivo es requerido'),
  marca: z.string().optional(),
  modelo: z.string().optional(),
  numero_serie: z.string().optional(),
  condicion_estetica: z.string().optional(),
  accesorios_incluidos: z.array(z.string()).optional(),
  tipo_seguridad: z.string().optional(),
  pin_acceso: z.string().optional(),
  patron_puntos: z.array(z.number()).optional(),
  secuencia_patron: z.array(z.number()).optional(),
  problema_reportado: z.string().min(1, 'El problema reportado es requerido'),
  prioridad: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  estado: z.enum(ESTADOS_PERMITIDOS_CREACION).optional().default('INGRESADO'),
  fecha_estimada_entrega: z.string().optional(),
  tiempo_estimado_minutos: z.number().optional(),
  notas: z.string().optional(),
  fotos_antes: z.array(z.string()).optional(),
  empresa_id: z.string().optional(),
  costo_estimado: z.number().optional(),
  margen_porcentaje: z.number().optional(),
  total_reparacion: z.number().optional(),
  abono: z.number().optional(),
  forma_pago: z.string().optional(),
  pagado: z.boolean().optional(),
  tiene_garantia: z.boolean().optional(),
  garantia_duracion: z.number().optional(),
  garantia_unidad: z.enum(['DIAS', 'MESES']).optional(),
  fecha_inicio_garantia: z.string().optional(),
  fecha_fin_garantia: z.string().optional(),
});

export type CreateRepairDto = z.infer<typeof createRepairSchema>;

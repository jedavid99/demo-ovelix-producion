import { z } from 'zod';

export const updateProviderSchema = z.object({
  nombre: z.string().min(1).optional(),
  contacto: z.string().optional(),
  dni: z.string().optional(),
  telefono: z.string().optional(),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  direccion: z.string().optional(),
  cuit: z.string().optional(),
  ciudad: z.string().optional(),
  provincia: z.string().optional(),
  codigo_postal: z.string().optional(),
  tipo_mercancia: z.string().optional(),
  terminos_envio: z.string().optional(),
  tiempo_entrega: z.string().optional(),
  formas_pago: z.string().optional(),
  notas: z.string().optional(),
  activo: z.boolean().optional(),
});

export type UpdateProviderDto = z.infer<typeof updateProviderSchema>;

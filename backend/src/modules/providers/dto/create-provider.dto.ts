import { z } from 'zod';

export const createProviderSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido'),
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
});

export type CreateProviderDto = z.infer<typeof createProviderSchema>;

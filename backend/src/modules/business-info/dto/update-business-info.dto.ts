import { z } from 'zod';

export const updateBusinessInfoSchema = z.object({
  nombre_negocio: z.string().min(2).optional(),
  propietario_nombre: z.string().min(2).optional(),
  telefono: z.string().min(1).optional(),
  email: z.string().email().optional(),
  direccion: z.string().min(1).optional(),
  ciudad: z.string().optional(),
  provincia: z.string().optional(),
  codigo_postal: z.string().optional(),
  sitio_web: z.string().url().optional().or(z.literal('')),
  logo_url: z.string().optional(),
  cuit: z.string().optional(),
  descripcion: z.string().optional(),
  horarios: z.any().optional(),
  moneda: z.string().optional(),
  formato_fecha: z.string().optional(),
  zona_horaria:       z.string().optional(),
  hora_cierre_caja:   z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:MM').optional(),
  margen_porcentaje:  z.array(z.number().min(0).max(1000)).optional(),
  pdf_config: z.object({
    companyName: z.string().optional(),
    companyAddress: z.string().optional(),
    companyPhone: z.string().optional(),
    companyEmail: z.string().optional(),
    warrantyMonths: z.string().optional(),
    warrantyTerms: z.string().optional(),
    showWatermark: z.boolean().optional(),
    watermarkUrl: z.string().optional(),
    primaryColor: z.string().optional(),
  }).optional(),
});

export type UpdateBusinessInfoDto = z.infer<typeof updateBusinessInfoSchema>;

import api from './api';

const unwrap = <T>(res: any): T => res?.data?.data ?? res?.data ?? res;

export interface Provider {
  id: string;
  nombre: string;
  contacto: string | null;
  dni: string | null;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  cuit: string | null;
  ciudad: string | null;
  provincia: string | null;
  codigo_postal: string | null;
  tipo_mercancia: string | null;
  terminos_envio: string | null;
  tiempo_entrega: string | null;
  formas_pago: string | null;
  notas: string | null;
  activo: boolean;
  created_at: string;
  updated_at: string;
  _count?: { stockItems: number };
  stockItems?: { id: string; nombre: string; codigo: string; stock_actual: number; precio_venta?: number; costo_unitario?: number }[];
}

export interface ProviderCreate {
  nombre: string;
  contacto?: string;
  dni?: string;
  telefono?: string;
  email?: string;
  direccion?: string;
  cuit?: string;
  ciudad?: string;
  provincia?: string;
  codigo_postal?: string;
  tipo_mercancia?: string;
  terminos_envio?: string;
  tiempo_entrega?: string;
  formas_pago?: string;
  notas?: string;
}

export const providersApi = {
  list: async (search?: string, tipo_mercancia?: string): Promise<Provider[]> => {
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (tipo_mercancia) params.tipo_mercancia = tipo_mercancia;
    const res = await api.get('/providers', { params });
    return unwrap<Provider[]>(res);
  },

  getById: async (id: string): Promise<Provider> => {
    const res = await api.get(`/providers/${id}`);
    return unwrap<Provider>(res);
  },

  create: async (data: ProviderCreate): Promise<Provider> => {
    const res = await api.post('/providers', data);
    return unwrap<Provider>(res);
  },

  update: async (id: string, data: Partial<ProviderCreate & { activo: boolean }>): Promise<Provider> => {
    const res = await api.put(`/providers/${id}`, data);
    return unwrap<Provider>(res);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/providers/${id}`);
  },
};

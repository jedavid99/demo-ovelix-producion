import api from './api';

export interface TallerRepair {
  id: string;
  empresa_id: string;
  taller_id: string;
  numero_reparacion?: string;
  cliente_nombre?: string;
  cliente_telefono?: string;
  cliente_dni?: string;
  dispositivo: string;
  marca?: string;
  modelo?: string;
  problema_reportado: string;
  estado: string;
  prioridad: string;
  pagado: boolean;
  precio?: number;
  descuento?: number;
  tiene_garantia: boolean;
  garantia_meses?: number;
  fecha_ingreso: string;
  fecha_estimada?: string;
  notas?: string;
  created_at: string;
  updated_at: string;
  taller: {
    id: string;
    nombre: string;
    contacto?: string;
    telefono?: string;
  };
}

export interface CreateTallerRepairData {
  taller_id: string;
  numero_reparacion?: string;
  cliente_nombre?: string;
  cliente_telefono?: string;
  cliente_dni?: string;
  dispositivo: string;
  marca?: string;
  modelo?: string;
  problema_reportado: string;
  estado?: string;
  prioridad?: string;
  pagado?: boolean;
  precio?: number;
  descuento?: number;
  tiene_garantia?: boolean;
  garantia_meses?: number;
  fecha_ingreso?: string;
  fecha_estimada?: string;
  notas?: string;
}

export interface UpdateTallerRepairData {
  numero_reparacion?: string;
  cliente_nombre?: string;
  cliente_telefono?: string;
  cliente_dni?: string;
  dispositivo?: string;
  marca?: string;
  modelo?: string;
  problema_reportado?: string;
  estado?: string;
  prioridad?: string;
  pagado?: boolean;
  precio?: number;
  descuento?: number;
  tiene_garantia?: boolean;
  garantia_meses?: number;
  fecha_estimada?: string;
  notas?: string;
}

export const tallerRepairsApi = {
  list: (tallerId?: string): Promise<TallerRepair[]> => {
    const params = tallerId ? { taller_id: tallerId } : {};
    return api.get('/taller-repairs', { params }).then(res => res.data?.data ?? res.data);
  },

  get: (id: string): Promise<TallerRepair> => {
    return api.get(`/taller-repairs/${id}`).then(res => res.data?.data ?? res.data);
  },

  create: (data: CreateTallerRepairData): Promise<TallerRepair> => {
    return api.post('/taller-repairs', data).then(res => res.data?.data ?? res.data);
  },

  update: (id: string, data: UpdateTallerRepairData): Promise<TallerRepair> => {
    return api.put(`/taller-repairs/${id}`, data).then(res => res.data?.data ?? res.data);
  },

  delete: (id: string): Promise<void> => {
    return api.delete(`/taller-repairs/${id}`);
  },

  togglePago: (id: string): Promise<TallerRepair> => {
    return api.put(`/taller-repairs/${id}/toggle-pago`).then(res => res.data?.data ?? res.data);
  },
};

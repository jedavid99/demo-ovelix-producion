import api from './api';
import type { StockItem, StockItemCreate, PaginatedResponse } from '@/types/stock.types';

const unwrap = <T>(res: any): T => res?.data?.data ?? res?.data ?? res;

export interface RepuestoItem {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  categoria: string;
  tipo_producto: string;
  categoria_dispositivo: string | null;
  subcategoria_tecnica: string | null;
  marca: string | null;
  modelo: string | null;
  imagen_url: string | null;
  stock_actual: number;
  stock_minimo: number;
  stock_maximo: number | null;
  costo_unitario: number;
  precio_venta: number;
  precio_mayorista: number | null;
  ubicacion_almacen: string | null;
  notas: string | null;
  proveedor: { id: string; nombre: string } | null;
  estado: string;
  compatibleWith: string[];
}

function mapToRepuesto(raw: any): RepuestoItem {
  return {
    id: raw.id,
    codigo: raw.codigo,
    nombre: raw.nombre,
    descripcion: raw.descripcion || null,
    categoria: raw.categoria,
    tipo_producto: raw.tipo_producto || 'repuesto',
    categoria_dispositivo: raw.categoria_dispositivo || null,
    subcategoria_tecnica: raw.subcategoria_tecnica || null,
    marca: raw.marca || null,
    modelo: raw.modelo || null,
    imagen_url: raw.imagen_url || null,
    stock_actual: raw.stock_actual,
    stock_minimo: raw.stock_minimo,
    stock_maximo: raw.stock_maximo ?? null,
    costo_unitario: Number(raw.costo_unitario),
    precio_venta: Number(raw.precio_venta),
    precio_mayorista: raw.precio_mayorista != null ? Number(raw.precio_mayorista) : null,
    ubicacion_almacen: raw.ubicacion_almacen || null,
    notas: raw.notas || null,
    proveedor: raw.proveedor || null,
    estado: raw.estado,
    compatibleWith: raw.modelo ? [raw.modelo] : [],
  };
}

export const repuestosService = {
  list: async (filters?: { search?: string; categoria?: string; estado?: string; limit?: number }): Promise<RepuestoItem[]> => {
    const params: Record<string, any> = { limit: filters?.limit || 200, tipo_producto: 'repuesto' };
    if (filters?.search) params.search = filters.search;
    if (filters?.categoria && filters.categoria !== 'all') params.categoria = filters.categoria;
    if (filters?.estado && filters.estado !== 'all') params.estado = filters.estado;

    const res = await api.get('/stock', { params });
    const data = unwrap<PaginatedResponse<StockItem>>(res);
    const items = data?.data || [];

    return items
      .filter((item: any) => item.estado !== 'inactivo')
      .map(mapToRepuesto);
  },

  getById: async (id: string): Promise<RepuestoItem> => {
    const res = await api.get(`/stock/${id}`);
    const item = unwrap<any>(res);
    return mapToRepuesto(item);
  },

  create: async (data: StockItemCreate): Promise<RepuestoItem> => {
    const res = await api.post('/stock', data);
    const item = unwrap<any>(res);
    return mapToRepuesto(item);
  },

  update: async (id: string, data: Partial<StockItemCreate>): Promise<RepuestoItem> => {
    const res = await api.put(`/stock/${id}`, data);
    const item = unwrap<any>(res);
    return mapToRepuesto(item);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/stock/${id}`);
  },

  getCategories: async (): Promise<string[]> => {
    const res = await api.get('/stock/categories');
    return unwrap<string[]>(res);
  },

  getNextCodigo: async (prefix: string): Promise<string> => {
    const res = await api.get('/stock', { params: { search: prefix, limit: 200 } });
    const data = unwrap<PaginatedResponse<StockItem>>(res);
    const items = data?.data || [];
    const matching = items
      .map((i: any) => i.codigo)
      .filter((c: any) => c && c.startsWith(`${prefix}-`))
      .map((c: string) => {
        const num = parseInt(c.split('-')[1], 10);
        return isNaN(num) ? 0 : num;
      });
    const max = matching.length > 0 ? Math.max(...matching) : 0;
    const next = max + 1;
    return `${prefix}-${String(next).padStart(2, '0')}`;
  },
};

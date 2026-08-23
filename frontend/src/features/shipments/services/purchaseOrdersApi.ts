import api from '@/services/api';

const unwrap = <T>(res: any): T => res?.data?.data ?? res?.data ?? res;

export type OrderStatus = 'Pendiente' | 'Enviada' | 'Recibida' | 'Cancelada';

export interface PurchaseOrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  provider: string;
  providerId: string;
  issueDate: string;
  deliveryDate: string | null;
  actualDeliveryDate: string | null;
  total: number;
  subtotal?: number;
  iva?: number;
  status: OrderStatus;
  notes?: string;
  motivoCancelacion?: string;
  items: PurchaseOrderItem[];
  statusHistory: { status: string; date: string; notes?: string }[];
}

export interface PurchaseOrderCreate {
  proveedor_id: string;
  fecha_entrega_estimada?: string | null;
  notas?: string | null;
  items: {
    stock_item_id?: string | null;
    nombre_producto: string;
    cantidad: number;
    precio_unitario: number;
    subtotal?: number;
  }[];
}

export interface PurchaseOrderUpdate {
  fecha_entrega_estimada?: string | null;
  fecha_entrega_real?: string | null;
  estado?: string;
  notas?: string | null;
  motivo_cancelacion?: string | null;
  items?: PurchaseOrderCreate['items'];
}

export interface OrderProvider {
  id: string;
  nombre: string;
  telefono: string | null;
}

export interface OrderProduct {
  id: string;
  nombre: string;
  codigo: string;
  precio_venta: number;
  costo_unitario: number;
  stock_actual: number;
}

export const purchaseOrdersApi = {
  list: async (search?: string, estado?: string): Promise<PurchaseOrder[]> => {
    const params: Record<string, any> = {};
    if (search) params.search = search;
    if (estado) params.estado = estado;
    const res = await api.get('/purchase-orders', { params });
    return unwrap<PurchaseOrder[]>(res);
  },

  getById: async (id: string): Promise<PurchaseOrder> => {
    const res = await api.get(`/purchase-orders/${id}`);
    return unwrap<PurchaseOrder>(res);
  },

  create: async (data: PurchaseOrderCreate): Promise<any> => {
    const res = await api.post('/purchase-orders', data);
    return unwrap(res);
  },

  update: async (id: string, data: PurchaseOrderUpdate): Promise<any> => {
    const res = await api.put(`/purchase-orders/${id}`, data);
    return unwrap(res);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/purchase-orders/${id}`);
  },

  getProviders: async (): Promise<OrderProvider[]> => {
    const res = await api.get('/purchase-orders/providers');
    return unwrap<OrderProvider[]>(res);
  },

  getProducts: async (search?: string): Promise<OrderProduct[]> => {
    const params: Record<string, any> = {};
    if (search) params.search = search;
    const res = await api.get('/purchase-orders/products', { params });
    return unwrap<OrderProduct[]>(res);
  },
};

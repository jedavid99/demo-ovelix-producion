export type OrderStatus = 'Pendiente' | 'Enviada' | 'Recibida' | 'Cancelada';

export interface OrderItem {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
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
  items: OrderItem[];
  statusHistory: { status: string; date: string; notes?: string }[];
}

export interface StatusChange {
  status: string;
  date: Date;
  notes?: string;
}

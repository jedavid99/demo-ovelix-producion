export interface CartItem {
  id: string;
  producto_id: string;
  model: string;
  price: number;
  storage: string;
  color: string;
  quantity: number;
  insurance?: string;
}

export interface IPhoneProduct {
  id: string;
  name: string;
  model: string;
  price: number;
  storage: string;
  color: string;
  stock: 'in' | 'low' | 'out';
  quantity?: number;
  images: string[];
}

export interface CustomerInfo {
  dni: string;
  nombre: string;
  telefono: string;
}

export interface InsurancePlan {
  id: string;
  name: string;
  price: number;
  features?: string;
}

export interface PaymentMethod {
  id: string;
  label: string;
  icon: React.ElementType;
}

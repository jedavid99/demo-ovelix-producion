export interface Accesorio {
  nombre: string;
  precio: string;
}

export interface IPhoneFormData {
  model: string;
  storage: string;
  color: string;
  condition: 'New' | 'Refurbished';
  imei1: string;
  imei2: string;
  serialNumber: string;
  partNumber: string;
  proveedor_id: string;
  supplier: string;
  purchaseDate: string;
  purchaseCost: string;
  retailPrice: string;
  taxRate: string;
  categoria: string;
  stock_actual: string;
  por_encargo: boolean;
  accesorios: Accesorio[];
}

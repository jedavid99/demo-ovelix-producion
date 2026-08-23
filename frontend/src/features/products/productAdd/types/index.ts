export interface ProductFormData {
  codigo: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  tipo_producto: string;
  categoria_dispositivo: string;
  subcategoria_tecnica: string;
  marca: string;
  modelo: string;
  imagen_url: string;
  canal_mercadolibre: string;
  canal_web: string;
  por_encargo: string;
  encargo_busqueda: string;
  precio_mayorista: string;
  codigo_barras: string;
  stock_actual: string;
  stock_minimo: string;
  stock_maximo: string;
  costo_unitario: string;
  precio_venta: string;
  ubicacion_almacen: string;
  notas: string;
  proveedor_id: string;
}

export interface ProductFormProps {
  form: ProductFormData;
  onChange: (field: keyof ProductFormData, value: string) => void;
}

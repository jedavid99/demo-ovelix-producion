import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { stockService } from '@/services/stockService';
import { toast } from '@/shared/components/ui/use-toast';
import type { ProductFormData } from '../types';
import type { StockItemCreate } from '@/types/stock.types';

const initialForm: ProductFormData = {
  codigo: '',
  nombre: '',
  descripcion: '',
  categoria: '',
  tipo_producto: 'mercancia',
  categoria_dispositivo: '',
  subcategoria_tecnica: '',
  marca: '',
  modelo: '',
  imagen_url: '',
  canal_mercadolibre: 'false',
  canal_web: 'false',
  por_encargo: 'false',
  encargo_busqueda: '',
  precio_mayorista: '',
  codigo_barras: '',
  stock_actual: '0',
  stock_minimo: '5',
  stock_maximo: '',
  costo_unitario: '',
  precio_venta: '',
  ubicacion_almacen: '',
  notas: '',
  proveedor_id: '',
};

export function useProductForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState<ProductFormData>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: keyof ProductFormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const toPayload = (): StockItemCreate => {
    const canales: string[] = [];
    if (form.canal_mercadolibre === 'true') canales.push('mercadolibre');
    if (form.canal_web === 'true') canales.push('web');

    return {
      codigo: form.codigo.trim(),
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || undefined,
      categoria: form.categoria_dispositivo || form.categoria || 'general',
      tipo_producto: form.tipo_producto,
      categoria_dispositivo: form.categoria_dispositivo || undefined,
      subcategoria_tecnica: form.subcategoria_tecnica || undefined,
      marca: form.marca.trim() || undefined,
      modelo: form.modelo.trim() || undefined,
      imagen_url: form.imagen_url.trim() || undefined,
      canal_venta: canales,
      por_encargo: form.por_encargo === 'true',
      encargo_busqueda: form.por_encargo === 'true' ? form.encargo_busqueda || undefined : undefined,
      precio_mayorista: form.precio_mayorista ? parseFloat(form.precio_mayorista) : undefined,
      codigo_barras: form.codigo_barras.trim() || undefined,
      stock_actual: form.por_encargo === 'true' ? 0 : (parseInt(form.stock_actual) || 0),
      stock_minimo: form.por_encargo === 'true' ? 0 : (parseInt(form.stock_minimo) || 0),
      stock_maximo: form.stock_maximo ? parseInt(form.stock_maximo) : undefined,
      costo_unitario: parseFloat(form.costo_unitario) || 0,
      precio_venta: parseFloat(form.precio_venta) || 0,
      ubicacion_almacen: form.ubicacion_almacen.trim() || undefined,
      notas: form.notas.trim() || undefined,
      proveedor_id: form.proveedor_id || undefined,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.codigo.trim() || !form.nombre.trim()) {
      toast({ title: 'Campos requeridos', description: 'Código y nombre son obligatorios.', variant: 'destructive' });
      return;
    }
    if (!form.costo_unitario || !form.precio_venta) {
      toast({ title: 'Campos requeridos', description: 'Costo de compra y precio de venta son obligatorios.', variant: 'destructive' });
      return;
    }
    setIsSubmitting(true);
    try {
      await stockService.create(toPayload());
      toast({ title: 'Producto agregado', description: `"${form.nombre}" se agregó al inventario.` });
      navigate('/stock');
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Error al guardar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return { form, handleChange, handleSubmit, isSubmitting };
}

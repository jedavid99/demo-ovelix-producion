import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { stockService } from '@/services/stockService';
import { toast } from '@/shared/components/ui/use-toast';
import type { ProductFormData } from '../types';
import type { StockItem, StockItemUpdate } from '@/types/stock.types';

export function useProductEditForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState<ProductFormData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    stockService.getById(id)
      .then(item => setForm(itemToForm(item)))
      .catch(() => {
        toast({ title: 'Error', description: 'No se pudo cargar el producto.', variant: 'destructive' });
        navigate('/stock');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleChange = (field: keyof ProductFormData, value: string) => {
    setForm(prev => prev ? { ...prev, [field]: value } : prev);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || !id) return;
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
      await stockService.update(id, toPayload(form));
      toast({ title: 'Producto actualizado', description: `"${form.nombre}" se actualizó correctamente.` });
      navigate('/stock');
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Error al guardar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return { form, handleChange, handleSubmit, isSubmitting, loading };
}

function itemToForm(item: StockItem): ProductFormData {
  return {
    codigo: item.codigo ?? '',
    nombre: item.nombre ?? '',
    descripcion: item.descripcion ?? '',
    categoria: item.categoria ?? '',
    tipo_producto: item.tipo_producto ?? 'mercancia',
    categoria_dispositivo: item.categoria_dispositivo ?? '',
    subcategoria_tecnica: item.subcategoria_tecnica ?? '',
    marca: item.marca ?? '',
    modelo: item.modelo ?? '',
    imagen_url: item.imagen_url ?? '',
    canal_mercadolibre: item.canal_venta?.includes('mercadolibre') ? 'true' : 'false',
    canal_web: item.canal_venta?.includes('web') ? 'true' : 'false',
    por_encargo: item.por_encargo ? 'true' : 'false',
    encargo_busqueda: item.encargo_busqueda ?? '',
    precio_mayorista: item.precio_mayorista ? String(item.precio_mayorista) : '',
    codigo_barras: item.codigo_barras ?? '',
    stock_actual: String(item.stock_actual ?? 0),
    stock_minimo: String(item.stock_minimo ?? 0),
    stock_maximo: item.stock_maximo != null ? String(item.stock_maximo) : '',
    costo_unitario: String(item.costo_unitario ?? ''),
    precio_venta: String(item.precio_venta ?? ''),
    ubicacion_almacen: item.ubicacion_almacen ?? '',
    notas: item.notas ?? '',
    proveedor_id: item.proveedor_id ?? '',
  };
}

function toPayload(form: ProductFormData): StockItemUpdate {
  const canales: string[] = [];
  if (form.canal_mercadolibre === 'true') canales.push('mercadolibre');
  if (form.canal_web === 'true') canales.push('web');

  return {
    codigo: form.codigo.trim(),
    nombre: form.nombre.trim(),
    descripcion: form.descripcion.trim() || undefined,
    categoria: form.categoria || 'general',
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
}

import { useState, useEffect, useCallback } from 'react';
import { Package, Filter, AlertCircle, DollarSign } from 'lucide-react';
import { toast } from '@/shared/components/ui/use-toast';
import { formatCurrency } from '@/utils/currency';
import { repuestosService } from '@/services/repuestosService';
import type { RepuestoItem } from '@/services/repuestosService';

export interface KpiItem {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}

export interface StatusBadge {
  variant: 'success' | 'warning' | 'destructive' | 'info';
  label: string;
}

export function useRepuestos() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeStatus, setActiveStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<RepuestoItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const [data, cats] = await Promise.all([
        repuestosService.list({ limit: 200 }),
        repuestosService.getCategories().catch(() => []),
      ]);
      // Filter to only repuestos (tipo_producto = 'repuesto')
      const repuestos = data.filter((item: any) => (item.tipo_producto || 'repuesto') === 'repuesto');
      setItems(repuestos);
      setCategories(Array.isArray(cats) ? cats : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const filteredItems = items.filter(item => {
    const matchSearch = !searchTerm ||
      item.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.codigo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = activeCategory === 'all' || item.categoria_dispositivo === activeCategory || item.categoria === activeCategory;
    const matchStatus = activeStatus === 'all' || item.estado === activeStatus;
    return matchSearch && matchCategory && matchStatus;
  });

  const totalItems = items.length;
  const totalCategories = new Set(items.map(i => i.categoria_dispositivo || i.categoria)).size;
  const lowStockItems = items.filter(i => i.stock_actual > 0 && i.stock_actual <= i.stock_minimo).length;
  const totalValue = items.reduce((sum, i) => sum + i.precio_venta * i.stock_actual, 0);

  const kpiData: KpiItem[] = [
    { label: 'Repuestos', value: loading ? '—' : totalItems, icon: Package, color: 'text-blue-600 dark:text-blue-400' },
    { label: 'Categorías', value: loading ? '—' : totalCategories, icon: Filter, color: 'text-indigo-600 dark:text-indigo-400' },
    { label: 'Stock bajo', value: loading ? '—' : lowStockItems, icon: AlertCircle, color: 'text-amber-600 dark:text-amber-400' },
    { label: 'Valor total', value: loading ? '—' : formatCurrency(totalValue), icon: DollarSign, color: 'text-emerald-600 dark:text-emerald-400' },
  ];

  const getStatusBadge = (item: RepuestoItem): StatusBadge => {
    if (item.stock_actual === 0) return { variant: 'destructive', label: 'Agotado' };
    if (item.stock_actual <= item.stock_minimo) return { variant: 'warning', label: 'Bajo stock' };
    return { variant: 'success', label: 'En stock' };
  };

  const handleSaveRepuesto = async (data: {
    nombre: string;
    codigo: string;
    categoria: string;
    marca?: string;
    modelo?: string;
    descripcion?: string;
    stock_actual: number;
    stock_minimo: number;
    costo_unitario: number;
    precio_venta: number;
    ubicacion_almacen?: string;
    notas?: string;
    compatibleWith?: string[];
  }) => {
    try {
      await repuestosService.create({
        codigo: data.codigo,
        nombre: data.nombre,
        categoria: data.categoria,
        tipo_producto: 'repuesto',
        marca: data.marca,
        modelo: data.compatibleWith?.join(', ') || data.modelo,
        descripcion: data.descripcion,
        stock_actual: data.stock_actual,
        stock_minimo: data.stock_minimo,
        costo_unitario: data.costo_unitario,
        precio_venta: data.precio_venta,
        ubicacion_almacen: data.ubicacion_almacen,
        notas: data.notas,
      });
      toast({ title: 'Repuesto agregado', description: `"${data.nombre}" se agregó al inventario.` });
      setIsModalOpen(false);
      fetchItems();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Error al guardar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    }
  };

  const handleDeleteRepuesto = async (id: string, name: string) => {
    try {
      await repuestosService.delete(id);
      toast({ title: 'Repuesto eliminado', description: `"${name}" fue eliminado.` });
      fetchItems();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Error al eliminar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    }
  };

  const clearFilters = () => {
    setActiveCategory('all');
    setActiveStatus('all');
    setSearchTerm('');
  };

  return {
    searchTerm, setSearchTerm,
    activeCategory, setActiveCategory,
    activeStatus, setActiveStatus,
    loading,
    isModalOpen, setIsModalOpen,
    filteredItems,
    totalItems,
    kpiData,
    categories,
    getStatusBadge,
    handleSaveRepuesto,
    handleDeleteRepuesto,
    clearFilters,
    fetchItems,
  };
}

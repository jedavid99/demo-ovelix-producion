import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, ArrowLeft, Wrench, X, Plus, Loader2 } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Badge } from '@/shared/components/ui/badge';
import { toast } from '@/shared/components/ui/use-toast';
import { repuestosService } from '@/services/repuestosService';
import { settingsApi } from '@/features/settings/services/settingsApi';
import { FormSection } from '../productAdd/components/FormSection';
import { PricingSection } from '../productAdd/components/PricingSection';
import { WholesalePricingSection } from '../productAdd/components/WholesalePricingSection';
import { ProviderSelect } from '../components/stock/ProviderSelect';
import type { TaxRate } from '@/features/settings/types/settings.types';

export default function RepuestosEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [taxRates, setTaxRates] = useState<TaxRate[]>([]);
  const [compatibilityInput, setCompatibilityInput] = useState('');
  const [form, setForm] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    tipo_producto: 'repuesto',
    categoria_dispositivo: '',
    subcategoria_tecnica: '',
    marca: '',
    modelo: '',
    stock_actual: '0',
    stock_minimo: '0',
    costo_unitario: '',
    precio_venta: '',
    ubicacion_almacen: '',
    notas: '',
    precio_mayorista: '',
    proveedor_id: '',
    compatibleWith: [] as string[],
  });

  useEffect(() => {
    settingsApi.getTaxRates().then(setTaxRates).catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    repuestosService.getById(id)
      .then(item => {
        setForm({
          codigo: item.codigo,
          nombre: item.nombre,
          descripcion: item.descripcion || '',
          tipo_producto: item.tipo_producto || 'repuesto',
          categoria_dispositivo: item.categoria_dispositivo || '',
          subcategoria_tecnica: item.subcategoria_tecnica || '',
          marca: item.marca || '',
          modelo: item.modelo || '',
          stock_actual: String(item.stock_actual),
          stock_minimo: String(item.stock_minimo),
          costo_unitario: String(item.costo_unitario),
          precio_venta: String(item.precio_venta),
          precio_mayorista: item.precio_mayorista != null ? String(item.precio_mayorista) : '',
          ubicacion_almacen: item.ubicacion_almacen || '',
          notas: item.notas || '',
          proveedor_id: item.proveedor?.id || '',
          compatibleWith: item.modelo ? item.modelo.split(', ').filter(Boolean) : [],
        });
      })
      .catch(() => {
        toast({ title: 'Error', description: 'No se pudo cargar el repuesto.', variant: 'destructive' });
        navigate('/stock/repuestos');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleChange = (field: string, value: string) => {
    setForm(prev => {
      const next = { ...prev, [field]: value };
      if (field === 'categoria_dispositivo') {
        next.subcategoria_tecnica = '';
      }
      return next;
    });
  };

  const addCompatibility = (device: string) => {
    const d = device || compatibilityInput;
    if (d && !form.compatibleWith.includes(d)) {
      setForm(prev => ({ ...prev, compatibleWith: [...prev.compatibleWith, d] }));
      setCompatibilityInput('');
    }
  };

  const removeCompatibility = (device: string) => {
    setForm(prev => ({ ...prev, compatibleWith: prev.compatibleWith.filter(d => d !== device) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    if (!form.nombre.trim()) {
      toast({ title: 'Campo requerido', description: 'El nombre es obligatorio.', variant: 'destructive' });
      return;
    }
    if (!form.categoria_dispositivo) {
      toast({ title: 'Campo requerido', description: 'Seleccioná una categoría de dispositivo.', variant: 'destructive' });
      return;
    }
    if (!form.costo_unitario || !form.precio_venta) {
      toast({ title: 'Campos requeridos', description: 'Costo y precio de venta son obligatorios.', variant: 'destructive' });
      return;
    }
    setIsSubmitting(true);
    try {
      await repuestosService.update(id, {
        codigo: form.codigo.trim(),
        nombre: form.nombre.trim(),
        categoria: form.categoria_dispositivo,
        tipo_producto: form.tipo_producto,
        categoria_dispositivo: form.categoria_dispositivo,
        subcategoria_tecnica: form.subcategoria_tecnica || undefined,
        marca: form.marca.trim() || undefined,
        modelo: form.compatibleWith.join(', ') || form.modelo.trim() || undefined,
        descripcion: form.descripcion.trim() || undefined,
        stock_actual: parseInt(form.stock_actual) || 0,
        stock_minimo: parseInt(form.stock_minimo) || 0,
        costo_unitario: parseFloat(form.costo_unitario) || 0,
        precio_venta: parseFloat(form.precio_venta) || 0,
        precio_mayorista: form.precio_mayorista ? parseFloat(form.precio_mayorista) : undefined,
        ubicacion_almacen: form.ubicacion_almacen.trim() || undefined,
        notas: form.notas.trim() || undefined,
        proveedor_id: form.proveedor_id || undefined,
      });
      toast({ title: 'Repuesto actualizado', description: `"${form.nombre}" se actualizó correctamente.` });
      navigate('/stock/repuestos');
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Error al guardar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen p-4 md:p-6 flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen p-4 md:p-6"
    >
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10">
              <Wrench size={22} className="text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Editar repuesto</h1>
              <p className="text-sm text-muted-foreground">Modificá los datos del repuesto.</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate('/stock/repuestos')} size="sm" className="h-9 gap-1.5 text-xs font-medium border-border/60">
            <ArrowLeft size={14} /> Volver
          </Button>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-4 pb-12">
          {/* Información del producto */}
          <FormSection title="Información del producto" index={0}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="codigo" className="text-xs font-semibold">Código</Label>
                <Input id="codigo" value={form.codigo} readOnly className="h-9 text-sm font-mono bg-muted/50 cursor-not-allowed" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nombre" className="text-xs font-semibold">Nombre *</Label>
                <Input id="nombre" value={form.nombre} onChange={e => handleChange('nombre', e.target.value)} className="h-9 text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="marca" className="text-xs font-semibold">Marca</Label>
                <Input id="marca" value={form.marca} onChange={e => handleChange('marca', e.target.value)} className="h-9 text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ubicacion" className="text-xs font-semibold">Ubicación</Label>
                <Input id="ubicacion" value={form.ubicacion_almacen} onChange={e => handleChange('ubicacion_almacen', e.target.value)} className="h-9 text-sm" />
              </div>
              <ProviderSelect value={form.proveedor_id} onChange={v => setForm(prev => ({ ...prev, proveedor_id: v }))} />
            </div>
            <div className="space-y-1.5 mt-4">
              <Label htmlFor="descripcion" className="text-xs font-semibold">Descripción</Label>
              <textarea
                id="descripcion"
                value={form.descripcion}
                onChange={e => handleChange('descripcion', e.target.value)}
                rows={2}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
              />
            </div>
          </FormSection>

          {/* Compatibilidad */}
          <FormSection title="Compatibilidad" index={1}>
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Dispositivos compatibles</Label>
              <div className="flex gap-2">
                <Input
                  value={compatibilityInput}
                  onChange={e => setCompatibilityInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCompatibility(''); } }}
                  placeholder="Ej. iPhone 14, Samsung S23..."
                  className="h-9 text-sm"
                />
                <Button type="button" variant="outline" size="sm" className="h-9 px-3" onClick={() => addCompatibility('')}>
                  <Plus size={14} />
                </Button>
              </div>
              {form.compatibleWith.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {form.compatibleWith.map(device => (
                    <Badge key={device} variant="secondary" className="gap-1 text-[11px]">
                      {device}
                      <button type="button" onClick={() => removeCompatibility(device)} className="ml-0.5 hover:text-destructive">
                        <X size={12} />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </FormSection>

          {/* Inventario */}
          <FormSection title="Inventario" index={2}>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="stock_actual" className="text-xs font-semibold">Stock actual</Label>
                <Input id="stock_actual" type="number" min="0" value={form.stock_actual} onChange={e => handleChange('stock_actual', e.target.value)} className="h-9 text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="stock_minimo" className="text-xs font-semibold">Stock mínimo</Label>
                <Input id="stock_minimo" type="number" min="0" value={form.stock_minimo} onChange={e => handleChange('stock_minimo', e.target.value)} className="h-9 text-sm" />
              </div>
            </div>
          </FormSection>

          {/* Precios */}
          <PricingSection
            form={form as any}
            onChange={(field, value) => setForm(prev => ({ ...prev, [field]: value }))}
            taxRates={taxRates}
          />

          {/* Precio Mayorista */}
          <WholesalePricingSection
            form={form as any}
            onChange={(field, value) => setForm(prev => ({ ...prev, [field]: value }))}
            taxRates={taxRates}
          />

          {/* Notas */}
          <FormSection title="Notas" index={3}>
            <textarea
              value={form.notas}
              onChange={e => handleChange('notas', e.target.value)}
              placeholder="Notas adicionales..."
              rows={2}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
            />
          </FormSection>

          {/* Submit */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
            className="flex justify-end pt-2"
          >
            <Button type="submit" size="sm" disabled={isSubmitting} className="h-9 gap-1.5 text-xs font-medium shadow-sm">
              <Save size={14} /> {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </motion.div>
        </form>
      </div>
    </motion.div>
  );
}

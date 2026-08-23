import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, ArrowLeft, Wrench, X, Plus, Loader2, Tag } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Badge } from '@/shared/components/ui/badge';
import { toast } from '@/shared/components/ui/use-toast';
import { repuestosService } from '@/services/repuestosService';
import { settingsApi } from '@/features/settings/services/settingsApi';
import { PricingSection } from '../productAdd/components/PricingSection';
import { WholesalePricingSection } from '../productAdd/components/WholesalePricingSection';
import { ProviderSelect } from '../components/stock/ProviderSelect';
import {
  TIPOS_PRODUCTO, CATEGORIAS_DISPOSITIVO,
  TIPO_PRODUCTO_MAP, CAT_DISPOSITIVO_MAP,
} from '../constants/repuestos.constants';
import type { TaxRate } from '@/features/settings/types/settings.types';

function getPrefix(nombre: string): string {
  return nombre
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z]/g, '')
    .substring(0, 4)
    .toUpperCase();
}

export default function RepuestosAddPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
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
    stock_actual: '1',
    stock_minimo: '2',
    costo_unitario: '',
    precio_venta: '',
    ubicacion_almacen: '',
    notas: '',
    precio_mayorista: '',
    proveedor_id: '',
    compatibleWith: [] as string[],
  });

  const handleChange = (field: string, value: string) => {
    setForm(prev => {
      const next = { ...prev, [field]: value };
      if (field === 'categoria_dispositivo') {
        next.subcategoria_tecnica = '';
      }
      return next;
    });
  };

  useEffect(() => {
    settingsApi.getTaxRates().then(setTaxRates).catch(() => {});
  }, []);

  useEffect(() => {
    const prefix = getPrefix(form.nombre);
    if (prefix.length < 2) {
      setForm(prev => ({ ...prev, codigo: '' }));
      return;
    }
    let cancelled = false;
    setIsGeneratingCode(true);
    repuestosService.getNextCodigo(prefix)
      .then(code => { if (!cancelled) setForm(prev => ({ ...prev, codigo: code })); })
      .catch(() => { if (!cancelled) setForm(prev => ({ ...prev, codigo: `${prefix}-01` })); })
      .finally(() => { if (!cancelled) setIsGeneratingCode(false); });
    return () => { cancelled = true; };
  }, [form.nombre]);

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
      await repuestosService.create({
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
      const tipoLabel = TIPO_PRODUCTO_MAP[form.tipo_producto]?.label || form.tipo_producto;
      toast({ title: `${tipoLabel} agregado`, description: `"${form.nombre}" se agregó al inventario.` });
      navigate('/stock/repuestos');
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Error al guardar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedDevice = CAT_DISPOSITIVO_MAP[form.categoria_dispositivo];

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="max-w-3xl mx-auto px-3 py-4 md:px-5 md:py-5">
        {/* ─── Header ─── */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 rounded-xl bg-primary/20 blur-md" />
                <div className="relative p-2 rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/25">
                  <Wrench size={16} strokeWidth={2.5} />
                </div>
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-foreground">
                  Nuevo repuesto
                </h1>
                <p className="text-xs text-muted-foreground">
                  Completá los datos para agregar al inventario
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/stock/repuestos')}
              className="gap-1 text-muted-foreground hover:text-foreground h-8 text-xs"
            >
              <ArrowLeft size={12} /> Volver
            </Button>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-3 pb-20">
          {/* ─── Código Preview (inventory tag) ─── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.05 }}
          >
            <div className="relative overflow-hidden rounded-xl border border-dashed border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30">
              <div className="absolute top-0 right-0 w-16 h-16 bg-amber-200/30 dark:bg-amber-800/20 rounded-bl-[2rem]" />
              <div className="relative px-4 py-3 flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/50 border border-amber-200 dark:border-amber-800">
                  <Tag size={14} className="text-amber-600 dark:text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400 mb-0.5">
                    Código de inventario
                  </p>
                  <AnimatePresence mode="wait">
                    {isGeneratingCode ? (
                      <motion.div
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-1.5"
                      >
                        <Loader2 size={12} className="animate-spin text-amber-500" />
                        <span className="text-[11px] text-amber-600/70 dark:text-amber-400/70">Generando...</span>
                      </motion.div>
                    ) : form.codigo ? (
                      <motion.div
                        key={form.codigo}
                        initial={{ opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -3 }}
                        transition={{ duration: 0.2 }}
                      >
                        <span className="font-mono text-lg font-black tracking-wider text-amber-700 dark:text-amber-300">
                          {form.codigo}
                        </span>
                      </motion.div>
                    ) : (
                      <motion.span
                        key="placeholder"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="font-mono text-sm text-amber-400 dark:text-amber-600"
                      >
                        ————
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-[9px] text-amber-600/60 dark:text-amber-400/60">Auto-generado</p>
                  <p className="text-[9px] text-amber-600/60 dark:text-amber-400/60">a partir del nombre</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ─── Section 1: Tipo de Producto ─── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="rounded-xl border border-border/60 bg-card shadow-sm overflow-hidden"
          >
            <div className="px-4 py-2.5 border-b border-border/40 bg-muted/30">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/10 text-[9px] font-black text-primary">1</span>
                <h2 className="text-xs font-bold text-foreground">Tipo de producto</h2>
              </div>
            </div>
            <div className="p-3">
              <div className="grid grid-cols-1 gap-1.5">
                {TIPOS_PRODUCTO.filter(t => t.id !== 'mercancia' && t.id !== 'equipo').map(tipo => (
                  <button
                    key={tipo.id}
                    type="button"
                    onClick={() => handleChange('tipo_producto', tipo.id)}
                    className={`group relative flex items-center gap-3 p-2.5 rounded-lg border transition-all duration-150 text-left ${
                      form.tipo_producto === tipo.id
                        ? 'border-primary bg-primary/5 shadow-sm shadow-primary/10'
                        : 'border-border/40 hover:border-border hover:bg-muted/30'
                    }`}
                  >
                    <div className={`flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-150 ${
                      form.tipo_producto === tipo.id
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'bg-muted text-muted-foreground group-hover:bg-muted/80'
                    }`}>
                      <Wrench size={13} strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`text-xs font-bold block ${
                        form.tipo_producto === tipo.id ? 'text-primary' : 'text-foreground'
                      }`}>
                        {tipo.label}
                      </span>
                      <span className="text-[10px] text-muted-foreground block">
                        {tipo.description}
                      </span>
                    </div>
                    {form.tipo_producto === tipo.id && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-4 h-4 rounded-full bg-primary flex items-center justify-center"
                      >
                        <svg className="w-2.5 h-2.5 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </motion.div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* ─── Section 2: Categoría por Dispositivo ─── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            className="rounded-xl border border-border/60 bg-card shadow-sm overflow-hidden"
          >
            <div className="px-4 py-2.5 border-b border-border/40 bg-muted/30">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/10 text-[9px] font-black text-primary">2</span>
                <h2 className="text-xs font-bold text-foreground">Categoría por dispositivo</h2>
              </div>
            </div>
            <div className="p-3">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5">
                {CATEGORIAS_DISPOSITIVO.map(cat => {
                  const Icon = cat.icon;
                  const isSelected = form.categoria_dispositivo === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleChange('categoria_dispositivo', cat.id)}
                      className={`group relative flex flex-col items-center gap-1.5 p-2.5 rounded-lg border transition-all duration-150 text-center ${
                        isSelected
                          ? `${cat.bgColor} ${cat.color} border-current shadow-sm`
                          : 'border-border/40 hover:border-border hover:bg-muted/30'
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg transition-all duration-150 ${
                        isSelected
                          ? 'bg-white/60 dark:bg-black/30 shadow-sm'
                          : 'bg-muted/60 group-hover:bg-muted/80'
                      }`}>
                        <Icon size={15} strokeWidth={2} />
                      </div>
                      <span className={`text-[10px] font-bold leading-tight ${
                        isSelected ? '' : 'text-foreground'
                      }`}>
                        {cat.label}
                      </span>
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="absolute top-1.5 right-1.5 w-3.5 h-3.5 rounded-full bg-current flex items-center justify-center"
                        >
                          <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </motion.div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Subcategoría técnica */}
              <AnimatePresence>
                {selectedDevice && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2.5 pt-2.5 border-t border-border/40">
                      <Label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">
                        Subcategoría técnica
                      </Label>
                      <div className="flex flex-wrap gap-1">
                        {selectedDevice.subcategorias.map(sub => (
                          <Badge
                            key={sub}
                            variant={form.subcategoria_tecnica === sub ? 'default' : 'outline'}
                            className={`cursor-pointer transition-all duration-150 text-[10px] font-medium px-2 py-0.5 rounded-md ${
                              form.subcategoria_tecnica === sub
                                ? 'shadow-sm'
                                : 'hover:bg-primary/10 hover:border-primary/30'
                            }`}
                            onClick={() => handleChange('subcategoria_tecnica', sub)}
                          >
                            {sub}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* ─── Section 3: Información del producto ─── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="rounded-xl border border-border/60 bg-card shadow-sm overflow-hidden"
          >
            <div className="px-4 py-2.5 border-b border-border/40 bg-muted/30">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/10 text-[9px] font-black text-primary">3</span>
                <h2 className="text-xs font-bold text-foreground">Información del producto</h2>
              </div>
            </div>
            <div className="p-3 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="nombre" className="text-[10px] font-bold">Nombre *</Label>
                  <Input
                    id="nombre"
                    value={form.nombre}
                    onChange={e => handleChange('nombre', e.target.value)}
                    placeholder="Ej. Pantalla OLED iPhone 14"
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="marca" className="text-[10px] font-bold">Marca</Label>
                  <Input
                    id="marca"
                    value={form.marca}
                    onChange={e => handleChange('marca', e.target.value)}
                    placeholder="Ej. OEM"
                    className="h-8 text-xs"
                  />
                </div>
              <div className="space-y-1">
                <Label htmlFor="ubicacion" className="text-[10px] font-bold">Ubicación</Label>
                <Input
                  id="ubicacion"
                  value={form.ubicacion_almacen}
                  onChange={e => handleChange('ubicacion_almacen', e.target.value)}
                  placeholder="Ej. Estante B-05"
                  className="h-8 text-xs"
                />
              </div>
              <ProviderSelect value={form.proveedor_id} onChange={v => setForm(prev => ({ ...prev, proveedor_id: v }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="descripcion" className="text-[10px] font-bold">Descripción</Label>
                <textarea
                  id="descripcion"
                  value={form.descripcion}
                  onChange={e => handleChange('descripcion', e.target.value)}
                  placeholder="Detalles del repuesto, estado, variantes..."
                  rows={2}
                  className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-all"
                />
              </div>
            </div>
          </motion.div>

          {/* ─── Section 4: Compatibilidad ─── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.25 }}
            className="rounded-xl border border-border/60 bg-card shadow-sm overflow-hidden"
          >
            <div className="px-4 py-2.5 border-b border-border/40 bg-muted/30">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/10 text-[9px] font-black text-primary">4</span>
                <h2 className="text-xs font-bold text-foreground">Compatibilidad</h2>
              </div>
            </div>
            <div className="p-3">
              <div className="flex gap-1.5">
                <Input
                  value={compatibilityInput}
                  onChange={e => setCompatibilityInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCompatibility(''); } }}
                  placeholder="Ej. iPhone 14, Samsung S23..."
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 px-2 border-dashed"
                  onClick={() => addCompatibility('')}
                >
                  <Plus size={12} />
                </Button>
              </div>
              <AnimatePresence>
                {form.compatibleWith.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-wrap gap-1 mt-2">
                      {form.compatibleWith.map(device => (
                        <Badge
                          key={device}
                          variant="secondary"
                          className="gap-1 text-[10px] font-medium py-0.5 px-2 rounded-md"
                        >
                          {device}
                          <button
                            type="button"
                            onClick={() => removeCompatibility(device)}
                            className="ml-0.5 p-0.5 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors"
                          >
                            <X size={9} />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {form.compatibleWith.length === 0 && (
                <p className="text-[10px] text-muted-foreground mt-1.5">
                  Opcional — agregá modelos compatibles
                </p>
              )}
            </div>
          </motion.div>

          {/* ─── Section 5: Inventario ─── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="rounded-xl border border-border/60 bg-card shadow-sm overflow-hidden"
          >
            <div className="px-4 py-2.5 border-b border-border/40 bg-muted/30">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/10 text-[9px] font-black text-primary">5</span>
                <h2 className="text-xs font-bold text-foreground">Inventario</h2>
              </div>
            </div>
            <div className="p-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="stock_actual" className="text-[10px] font-bold">Stock actual</Label>
                  <Input
                    id="stock_actual"
                    type="number"
                    min="0"
                    value={form.stock_actual}
                    onChange={e => handleChange('stock_actual', e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="stock_minimo" className="text-[10px] font-bold">Stock mínimo</Label>
                  <Input
                    id="stock_minimo"
                    type="number"
                    min="0"
                    value={form.stock_minimo}
                    onChange={e => handleChange('stock_minimo', e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* ─── Section 6: Precios ─── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.35 }}
          >
            <PricingSection
              form={form as any}
              onChange={(field, value) => setForm(prev => ({ ...prev, [field]: value }))}
              taxRates={taxRates}
            />
          </motion.div>

          {/* ─── Section 6b: Precio Mayorista ─── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.38 }}
          >
            <WholesalePricingSection
              form={form as any}
              onChange={(field, value) => setForm(prev => ({ ...prev, [field]: value }))}
              taxRates={taxRates}
            />
          </motion.div>

          {/* ─── Section 7: Notas ─── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
            className="rounded-xl border border-border/60 bg-card shadow-sm overflow-hidden"
          >
            <div className="px-4 py-2.5 border-b border-border/40 bg-muted/30">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/10 text-[9px] font-black text-primary">7</span>
                <h2 className="text-xs font-bold text-foreground">Notas</h2>
              </div>
            </div>
            <div className="p-3">
              <textarea
                value={form.notas}
                onChange={e => handleChange('notas', e.target.value)}
                placeholder="Notas internas, proveedor, condición..."
                rows={2}
                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-all"
              />
            </div>
          </motion.div>
        </form>

        {/* ─── Sticky Submit Bar ─── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.45 }}
          className="fixed bottom-0 left-0 right-0 z-40"
        >
          <div className="bg-card/80 backdrop-blur-xl border-t border-border/60 shadow-[0_-2px_12px_rgba(0,0,0,0.06)]">
            <div className="max-w-3xl mx-auto px-3 md:px-5 py-2 flex items-center justify-between">
              <div className="hidden sm:block">
                {form.codigo && (
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Código: <span className="font-bold text-foreground">{form.codigo}</span>
                  </span>
                )}
              </div>
              <div className="flex gap-1.5 sm:ml-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/stock/repuestos')}
                  disabled={isSubmitting}
                  className="h-7 px-3 text-[10px] font-medium"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={handleSubmit}
                  className="h-7 px-3.5 gap-1 text-[10px] font-bold shadow-md shadow-primary/20 hover:shadow-primary/30 transition-shadow"
                >
                  {isSubmitting ? (
                    <Loader2 size={11} className="animate-spin" />
                  ) : (
                    <Save size={11} />
                  )}
                  {isSubmitting ? 'Guardando...' : 'Guardar'}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

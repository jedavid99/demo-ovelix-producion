import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, ArrowLeft, Package } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { settingsApi } from '@/features/settings/services/settingsApi';
import { useProductForm } from '../hooks/useProductForm';
import { GeneralInfoSection } from '../components/GeneralInfoSection';
import { InventorySection } from '../components/InventorySection';
import { PricingSection } from '../components/PricingSection';
import { WholesalePricingSection } from '../components/WholesalePricingSection';
import { SalesInfoSection } from '../components/SalesInfoSection';
import { ImageSection } from '../components/ImageSection';
import { NotesSection } from '../components/NotesSection';
import { ProviderSelect } from '../../components/stock/ProviderSelect';
import { TIPOS_PRODUCTO, CATEGORIAS_DISPOSITIVO, CAT_DISPOSITIVO_MAP } from '../../constants/repuestos.constants';
import { FormSection } from '../components/FormSection';
import { Label } from '@/shared/components/ui/label';
import { Badge } from '@/shared/components/ui/badge';
import type { TaxRate } from '@/features/settings/types/settings.types';

export default function ProductAddPage() {
  const navigate = useNavigate();
  const [taxRates, setTaxRates] = useState<TaxRate[]>([]);
  const { form, handleChange, handleSubmit, isSubmitting } = useProductForm();

  useEffect(() => {
    settingsApi.getTaxRates().then(setTaxRates).catch(() => {});
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-muted p-4 md:p-6"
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
              <Package size={22} className="text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Agregar producto</h1>
              <p className="text-sm text-muted-foreground">Completa los datos del nuevo repuesto o producto.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate('/stock')} size="sm" className="h-9 gap-1.5 text-xs font-medium border-border/60">
              <ArrowLeft size={14} /> Volver
            </Button>
            <Button onClick={handleSubmit} size="sm" disabled={isSubmitting} className="h-9 gap-1.5 text-xs font-medium shadow-sm">
              <Save size={14} /> {isSubmitting ? 'Guardando...' : 'Guardar producto'}
            </Button>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-4 pb-12">
          {/* Tipo de Producto */}
          <FormSection title="Tipo de producto" index={0}>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {TIPOS_PRODUCTO.filter(t => t.id !== 'repuesto').map(tipo => (
                <button
                  key={tipo.id}
                  type="button"
                  onClick={() => handleChange('tipo_producto', tipo.id)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all duration-150 ${
                    form.tipo_producto === tipo.id
                      ? 'border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20'
                      : 'border-border/50 hover:border-border hover:bg-muted/30'
                  }`}
                >
                  <span className={`text-xs font-bold ${form.tipo_producto === tipo.id ? 'text-primary' : 'text-foreground'}`}>
                    {tipo.label}
                  </span>
                  <span className="text-[10px] text-muted-foreground text-center leading-tight">{tipo.description}</span>
                </button>
              ))}
            </div>

            {/* Categoría por Dispositivo */}
            <Label className="text-xs font-semibold mb-2 block">Categoría por dispositivo</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3">
              {CATEGORIAS_DISPOSITIVO.map(cat => {
                const Icon = cat.icon;
                const isSelected = form.categoria_dispositivo === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => { handleChange('categoria_dispositivo', cat.id); handleChange('subcategoria_tecnica', ''); }}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-150 text-left ${
                      isSelected
                        ? `${cat.bgColor} ${cat.color} border-current shadow-sm`
                        : 'border-border/50 hover:border-border hover:bg-muted/30'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-white/50 dark:bg-black/20' : 'bg-muted/50'}`}>
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{cat.label}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Subcategoría */}
            {form.categoria_dispositivo && CAT_DISPOSITIVO_MAP[form.categoria_dispositivo] && (
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Subcategoría técnica</Label>
                <div className="flex flex-wrap gap-1.5">
                  {CAT_DISPOSITIVO_MAP[form.categoria_dispositivo].subcategorias.map(sub => (
                    <Badge
                      key={sub}
                      variant={form.subcategoria_tecnica === sub ? 'default' : 'outline'}
                      className="cursor-pointer hover:bg-primary/15 transition-all duration-150 text-[11px] font-medium px-2.5"
                      onClick={() => handleChange('subcategoria_tecnica', sub)}
                    >
                      {sub}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </FormSection>

          <GeneralInfoSection form={form} onChange={handleChange} />
          <ImageSection form={form} onChange={handleChange} />
          <InventorySection form={form} onChange={handleChange} />
          <div className="max-w-4xl mx-auto">
            <ProviderSelect value={form.proveedor_id} onChange={v => handleChange('proveedor_id', v)} />
          </div>
          <PricingSection form={form} onChange={handleChange} taxRates={taxRates} />
          <WholesalePricingSection form={form} onChange={handleChange} taxRates={taxRates} />
          <SalesInfoSection form={form} onChange={handleChange} />
          <NotesSection form={form} onChange={handleChange} />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.3, ease: 'easeOut' }}
            className="flex items-center justify-end gap-3 pt-5 border-t border-border/50"
          >
            <Button type="button" variant="outline" size="sm" onClick={() => navigate('/stock')} className="h-9 gap-1.5 text-xs font-medium border-border/60">
              Cancelar
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="h-9 gap-1.5 text-xs font-medium shadow-sm">
              <Save size={14} /> {isSubmitting ? 'Guardando...' : 'Guardar producto'}
            </Button>
          </motion.div>
        </form>
      </div>
    </motion.div>
  );
}

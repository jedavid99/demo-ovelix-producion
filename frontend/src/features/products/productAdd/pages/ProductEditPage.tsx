import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, ArrowLeft, Loader2, Pencil } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { settingsApi } from '@/features/settings/services/settingsApi';
import { useProductEditForm } from '../hooks/useProductEditForm';
import { GeneralInfoSection } from '../components/GeneralInfoSection';
import { InventorySection } from '../components/InventorySection';
import { PricingSection } from '../components/PricingSection';
import { WholesalePricingSection } from '../components/WholesalePricingSection';
import { SalesInfoSection } from '../components/SalesInfoSection';
import { ImageSection } from '../components/ImageSection';
import { NotesSection } from '../components/NotesSection';
import { ProviderSelect } from '../../components/stock/ProviderSelect';
import type { TaxRate } from '@/features/settings/types/settings.types';

export default function ProductEditPage() {
  const navigate = useNavigate();
  const [taxRates, setTaxRates] = useState<TaxRate[]>([]);
  const { form, handleChange, handleSubmit, isSubmitting, loading } = useProductEditForm();

  useEffect(() => {
    settingsApi.getTaxRates().then(setTaxRates).catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-primary" size={28} />
          <p className="text-sm text-muted-foreground">Cargando producto...</p>
        </div>
      </div>
    );
  }

  if (!form) return null;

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
              <Pencil size={22} className="text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Editar producto</h1>
              <p className="text-sm text-muted-foreground">Modificá los datos del producto.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate('/stock')} size="sm" className="h-9 gap-1.5 text-xs font-medium border-border/60">
              <ArrowLeft size={14} /> Volver
            </Button>
            <Button onClick={handleSubmit} size="sm" disabled={isSubmitting} className="h-9 gap-1.5 text-xs font-medium shadow-sm">
              <Save size={14} /> {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-4 pb-12">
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
              <Save size={14} /> {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </motion.div>
        </form>
      </div>
    </motion.div>
  );
}

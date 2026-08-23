import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, ArrowLeft, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { toast } from '@/shared/components/ui/use-toast';
import { providersApi } from '@/services/providersService';
import { useProviderForm } from '../hooks/useProviderForm';
import { BasicInfoSection } from '../components/BasicInfoSection';
import { ContactSection } from '../components/ContactSection';
import { CategoriesSection } from '../components/CategoriesSection';
import { AddressSection } from '../components/AddressSection';

export default function ProviderAddPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async (data: any) => {
    setIsSubmitting(true);
    try {
      await providersApi.create({
        nombre: data.businessName,
        contacto: data.contactName,
        dni: data.contactDni || undefined,
        telefono: data.phone,
        email: data.email || undefined,
        direccion: data.address || undefined,
        cuit: data.taxId || undefined,
        ciudad: data.city || undefined,
        codigo_postal: data.postal || undefined,
        tipo_mercancia: data.tipoMercancia || undefined,
        terminos_envio: data.terminosEnvio || undefined,
        tiempo_entrega: data.leadTime || undefined,
        formas_pago: data.formasPago || undefined,
      });
      toast({ title: 'Proveedor creado', description: `"${data.businessName}" se agregó correctamente.` });
      navigate('/providers');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Error al guardar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const { form, errors, handleChange, toggleCategory, handlePartsChange, removePart, handleSubmit } = useProviderForm(handleSave);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-muted/30 p-4 md:p-6"
    >
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 rounded-xl bg-primary/20 blur-md" />
                <div className="relative p-2 rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/25">
                  <Save size={16} strokeWidth={2.5} />
                </div>
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-foreground">Nuevo proveedor</h1>
                <p className="text-xs text-muted-foreground">Completá los datos del proveedor</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/providers')} className="gap-1 text-muted-foreground hover:text-foreground h-8 text-xs">
              <ArrowLeft size={12} /> Volver
            </Button>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-3 pb-20">
          <BasicInfoSection form={form} errors={errors} onChange={handleChange} />
          <ContactSection form={form} errors={errors} onChange={handleChange} />
          <AddressSection form={form} errors={errors} onChange={handleChange} />

          {/* Submit */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="flex justify-end gap-2 pt-2"
          >
            <Button variant="outline" type="button" onClick={() => navigate('/providers')} size="sm" className="h-8 text-xs" disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="h-8 px-4 gap-1.5 text-xs font-bold shadow-md shadow-primary/20">
              {isSubmitting ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
              {isSubmitting ? 'Guardando...' : 'Guardar proveedor'}
            </Button>
          </motion.div>
        </form>
      </div>
    </motion.div>
  );
}

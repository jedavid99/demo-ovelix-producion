import React from 'react';
import { useParams } from 'react-router-dom';
import { Save, Loader2, ClipboardList, Package, DollarSign, History, ChevronDown, Wrench } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useRepairEdit } from './useRepairEdit';
import { EditHeader } from './EditHeader';
import { EditStatusForm } from './EditStatusForm';
import { EditPartsForm } from './EditPartsForm';
import { EditCostsForm } from './EditCostsForm';
import { EditAssignmentForm } from './EditAssignmentForm';
import { EditNotesForm } from './EditNotesForm';
import { EditPaymentForm } from './EditPaymentForm';
import { EditSecurityForm } from './EditSecurityForm';
import { EditHardwareForm } from './EditHardwareForm';
import { GarantiaProgress } from '../GarantiaProgress';
import { RepairTimeline } from '../RepairTimeline';

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-background -m-4 md:-m-6 p-4 md:p-6">
      <div className="max-w-3xl mx-auto space-y-3">
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}

interface SectionProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  badge?: number;
  defaultOpen?: boolean;
  accent?: boolean;
  children: React.ReactNode;
}

function Section({ title, description, icon, badge, defaultOpen = false, accent = false, children }: SectionProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);

  return (
    <div className={`rounded-xl border bg-card shadow-sm overflow-hidden transition-colors ${isOpen ? (accent ? 'border-primary/40 shadow-md' : 'border-border') : 'border-border hover:border-primary/20'}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center gap-2.5 px-4 py-3 text-left transition-colors hover:bg-muted/20"
        aria-expanded={isOpen}
      >
        <div className={`flex h-8 w-8 items-center justify-lg rounded-lg shrink-0 transition-colors ${isOpen ? (accent ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary') : 'bg-muted text-muted-foreground'}`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-xs text-foreground">{title}</span>
            {badge !== undefined && badge > 0 && (
              <span className="text-[9px] bg-primary/10 text-primary rounded-full px-1.5 py-0.5 font-bold">
                {badge}
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground truncate">{description}</p>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
        >
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-border/60 px-4 pb-4 pt-3">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function RepairEdit() {
  const { id } = useParams<{ id: string }>();

  const {
    loading,
    saving,
    repairData,
    formData,
    setFormData,
    repuestos,
    nuevoRepuesto,
    setNuevoRepuesto,
    agregarRepuesto,
    eliminarRepuesto,
    handleSave,
  } = useRepairEdit(id);

  const saldoPendiente = (formData.total_reparacion || 0) - (formData.monto_pagado || 0);
  const debeAbrirCobro = !formData.pagado && saldoPendiente > 0;

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-background -m-4 md:-m-6 p-4 md:p-6">
      <main className="max-w-3xl mx-auto pb-28 space-y-3">
        <EditHeader repairData={repairData} formData={formData} />

        <Section
          title="Diagnóstico"
          description="Problema, diagnóstico y reparación"
          icon={<ClipboardList className="h-4 w-4" />}
        >
          <EditStatusForm formData={formData} setFormData={setFormData} repairId={id} />
        </Section>

        <Section
          title="Costos"
          description="Repuestos y costo de piezas"
          icon={<Package className="h-4 w-4" />}
          badge={repuestos.length}
        >
          <EditPartsForm
            repuestos={repuestos}
            nuevoRepuesto={nuevoRepuesto}
            setNuevoRepuesto={setNuevoRepuesto}
            agregarRepuesto={agregarRepuesto}
            eliminarRepuesto={eliminarRepuesto}
          />
          <div className="border-t border-border/60 mt-3 pt-3">
            <EditCostsForm formData={formData} />
          </div>
        </Section>

        <Section
          title="Cobro"
          description="Precio total y registro de pago"
          icon={<DollarSign className="h-4 w-4" />}
          defaultOpen={debeAbrirCobro}
          accent={debeAbrirCobro}
        >
          <EditPaymentForm formData={formData} setFormData={setFormData} />
        </Section>

        <Section
          title="Detalles del servicio"
          description="Técnico, notas y configuración"
          icon={<Wrench className="h-4 w-4" />}
        >
          <div className="space-y-4">
            <EditAssignmentForm formData={formData} setFormData={setFormData} />
            <div className="border-t border-border/60 pt-3">
              <EditNotesForm formData={formData} setFormData={setFormData} />
            </div>
            <div className="border-t border-border/60 pt-3">
              <EditSecurityForm formData={formData} setFormData={setFormData} repairData={repairData} />
            </div>
            <div className="border-t border-border/60 pt-3">
              <EditHardwareForm formData={formData} setFormData={setFormData} />
            </div>
          </div>
        </Section>

        <Section
          title="Garantía e Historial"
          description="Vigencia y cambios de estado"
          icon={<History className="h-4 w-4" />}
        >
          <div className="space-y-4">
            {repairData && (
              <GarantiaProgress
                tiene_garantia={repairData.tiene_garantia || false}
                fecha_inicio_garantia={repairData.fecha_inicio_garantia}
                fecha_fin_garantia={repairData.fecha_fin_garantia}
                garantia_duracion={repairData.garantia_duracion}
                garantia_unidad={repairData.garantia_unidad}
              />
            )}
            <div className="border-t border-border/60 pt-3">
              <RepairTimeline repairId={id || ''} />
            </div>
          </div>
        </Section>
      </main>

      {/* Sticky save bar */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-background/95 backdrop-blur-md z-50">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-2.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="hidden sm:inline font-medium">
              {repairData?.numero_reparacion || 'Reparación'}
            </span>
            {repairData?.cliente_nombre && (
              <>
                <span className="hidden sm:inline text-muted-foreground/50">·</span>
                <span className="hidden sm:inline">{repairData.cliente_nombre}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex h-9 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-50 sm:w-auto"
          >
            {saving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                Guardar Cambios
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

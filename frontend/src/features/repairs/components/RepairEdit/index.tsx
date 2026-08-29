import React from 'react';
import { useParams } from 'react-router-dom';
import { Save, Loader2, ClipboardList, Package, DollarSign, Settings, Shield, History } from 'lucide-react';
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
      <div className="max-w-4xl mx-auto space-y-5">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-8 w-32 rounded-lg" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    </div>
  );
}

interface AccordionSectionProps {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  badge?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function AccordionSection({ id, title, description, icon, badge, defaultOpen = false, children }: AccordionSectionProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);

  return (
    <div className={`rounded-xl border-2 bg-card shadow-sm overflow-hidden transition-colors ${isOpen ? 'border-primary/30' : 'border-border'}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-muted/30"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          <div className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${isOpen ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
            {icon}
          </div>
          <div>
            <span className="font-semibold text-sm text-foreground">{title}</span>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {badge !== undefined && badge > 0 && (
            <span className="text-xs bg-primary/10 text-primary rounded-full px-2 py-0.5 font-medium">
              {badge}
            </span>
          )}
          <svg
            className={`h-4 w-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>
      {isOpen && (
        <div className="border-t border-border px-5 pb-5 pt-4">
          {children}
        </div>
      )}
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

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-background -m-4 md:-m-6 p-4 md:p-6">
      <main className="max-w-4xl mx-auto pb-28 space-y-5">
        <EditHeader repairData={repairData} formData={formData} />

        <AccordionSection
          id="diagnostico"
          title="Diagnóstico"
          description="Problema, diagnóstico y reparación realizada"
          icon={<ClipboardList className="h-4 w-4" />}
          defaultOpen={true}
        >
          <EditStatusForm formData={formData} setFormData={setFormData} />
        </AccordionSection>

        <AccordionSection
          id="repuestos-costos"
          title="Repuestos y Costos"
          description="Gestionar repuestos y definir costos"
          icon={<Package className="h-4 w-4" />}
          badge={repuestos.length}
          defaultOpen={true}
        >
          <EditPartsForm
            repuestos={repuestos}
            nuevoRepuesto={nuevoRepuesto}
            setNuevoRepuesto={setNuevoRepuesto}
            agregarRepuesto={agregarRepuesto}
            eliminarRepuesto={eliminarRepuesto}
          />
          <div className="border-t border-border mt-4 pt-4">
            <EditCostsForm formData={formData} setFormData={setFormData} />
          </div>
        </AccordionSection>

        <AccordionSection
          id="pago"
          title="Pago"
          description="Estado de pago y método de cobro"
          icon={<DollarSign className="h-4 w-4" />}
          defaultOpen={true}
        >
          <EditPaymentForm formData={formData} setFormData={setFormData} />
        </AccordionSection>

        <AccordionSection
          id="avanzado"
          title="Configuración Avanzada"
          description="Técnico, notas, seguridad y hardware"
          icon={<Settings className="h-4 w-4" />}
        >
          <div className="space-y-5">
            <EditAssignmentForm formData={formData} setFormData={setFormData} />
            <div className="border-t border-border pt-4">
              <EditNotesForm formData={formData} setFormData={setFormData} />
            </div>
            <div className="border-t border-border pt-4">
              <EditSecurityForm formData={formData} setFormData={setFormData} repairData={repairData} />
            </div>
            <div className="border-t border-border pt-4">
              <EditHardwareForm formData={formData} setFormData={setFormData} />
            </div>
          </div>
        </AccordionSection>

        {repairData && (
          <AccordionSection
            id="garantia"
            title="Garantía"
            description="Estado y vigencia de la garantía"
            icon={<Shield className="h-4 w-4" />}
          >
            <GarantiaProgress
              tiene_garantia={repairData.tiene_garantia || false}
              fecha_inicio_garantia={repairData.fecha_inicio_garantia}
              fecha_fin_garantia={repairData.fecha_fin_garantia}
              garantia_duracion={repairData.garantia_duracion}
              garantia_unidad={repairData.garantia_unidad}
            />
          </AccordionSection>
        )}

        <AccordionSection
          id="historial"
          title="Historial"
          description="Cambios de estado anteriores"
          icon={<History className="h-4 w-4" />}
        >
          <RepairTimeline repairId={id || ''} />
        </AccordionSection>
      </main>

      {/* Sticky save bar */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-background/95 backdrop-blur-md z-50">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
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
            className="flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-50 sm:w-auto"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Guardar Cambios
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

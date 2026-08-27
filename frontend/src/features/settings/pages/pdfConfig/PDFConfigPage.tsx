import { useEffect } from 'react';
import { Download, Save, RotateCcw, Building2, User, Shield, Palette, Loader2 } from 'lucide-react';
import { usePDFConfig } from '@/features/settings/hooks/pdfConfig/usePDFConfig';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Switch } from '@/shared/components/ui/switch';
import { useSettings } from '../../hooks/useSettings';

export default function PDFConfigPage() {
  const { data, isGenerating, loading, previewRef, handleChange, resetData, loadData, handleSave, generatePDF } = usePDFConfig();
  const { sectionLoading, businessInfo } = useSettings();

  useEffect(() => {
    if (businessInfo) {
      loadData(businessInfo);
    }
  }, [businessInfo, loadData]);

  if (sectionLoading || loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-lg font-medium text-foreground">Cargando configuración PDF</p>
        <p className="text-sm text-muted-foreground">Estamos cargando tus datos de configuración...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[500px]">
      <header className="border-b border-border pb-6 mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Configuración PDF</h1>
        <p className="mt-2 text-base text-muted-foreground">
          Personalizá la orden de servicio que se genera para cada reparación
        </p>
      </header>

      <div className="space-y-6 pb-8">
        {/* Company info section */}
        <Section icon={<Building2 size={16} />} title="Información de la empresa">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Nombre del negocio" value={data.companyName} onChange={v => handleChange('companyName', v)} placeholder="Ej. Taller Técnico SRL" />
            <Field label="Dirección" value={data.companyAddress} onChange={v => handleChange('companyAddress', v)} placeholder="Ej. Av. Siempreviva 123" />
            <Field label="Teléfono" value={data.companyPhone} onChange={v => handleChange('companyPhone', v)} placeholder="Ej. +54 9 11 1234-5678" />
            <Field label="Email" value={data.companyEmail} onChange={v => handleChange('companyEmail', v)} placeholder="Ej. contacto@taller.com" />
            <Field label="CUIT/CUIL" value={data.companyCuit} onChange={v => handleChange('companyCuit', v)} placeholder="Ej. 30-12345678-9" />
          </div>
        </Section>

        {/* Warranty section */}
        <Section icon={<Shield size={16} />} title="Términos de garantía">
          <TextareaField
            label="Términos y condiciones de garantía"
            value={data.warrantyTerms}
            onChange={v => handleChange('warrantyTerms', v)}
            rows={4}
            placeholder="Ej. La garantía cubre defectos de fabricación y mano de obra por 12 meses..."
          />
        </Section>

        {/* Technician section */}
        <Section icon={<User size={16} />} title="Técnico asignado">
          <Field label="Nombre del técnico" value={data.technicianName} onChange={v => handleChange('technicianName', v)} placeholder="Ej. María González" />
        </Section>

        {/* Watermark section */}
        <Section icon={<Palette size={16} />} title="Marca de agua">
          <div className="flex items-center justify-between">
            <Label className="text-sm text-foreground">Mostrar marca de agua (usa el logo del negocio)</Label>
            <Switch checked={data.showWatermark} onCheckedChange={v => handleChange('showWatermark', v)} aria-label="Activar marca de agua" />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            La marca de agua se superpondrá sobre la orden de servicio usando el logo cargado.
          </p>
        </Section>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button onClick={handleSave} disabled={isGenerating} className="flex-1 flex items-center justify-center">
            <Save size={16} className="mr-2" />
            {isGenerating ? 'Guardando...' : 'Guardar configuración'}
          </Button>
          <Button onClick={generatePDF} disabled={isGenerating} variant="outline" className="flex-1 flex items-center justify-center">
            <Download size={16} className="mr-2" />
            {isGenerating ? 'Generando...' : 'Ver PDF de ejemplo'}
          </Button>
          <Button onClick={() => resetData()} variant="outline" size="icon" aria-label="Restablecer configuración">
            <RotateCcw size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-muted/50 border-b border-border">
        <span className="text-primary">{icon}</span>
        <span className="text-sm font-semibold">{title}</span>
      </div>
      <div className="p-4 space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

function TextareaField({ label, value, onChange, rows = 3 }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Textarea value={value} onChange={e => onChange(e.target.value)} rows={rows} />
    </div>
  );
}

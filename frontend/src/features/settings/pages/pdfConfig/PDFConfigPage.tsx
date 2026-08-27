import { useEffect } from 'react';
import { Download, Save, RotateCcw, Shield, Palette, Building2, Mail, Phone, MapPin, CreditCard } from 'lucide-react';
import { usePDFConfig } from '@/features/settings/hooks/pdfConfig/usePDFConfig';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Switch } from '@/shared/components/ui/switch';
import type { BusinessInfo } from '@/types/businessInfo.types';

export default function PDFConfigPage({ businessInfo }: { businessInfo?: BusinessInfo | null }) {
  const { data, isGenerating, previewRef, handleChange, resetData, loadData, handleSave, generatePDF } = usePDFConfig();

  useEffect(() => {
    if (businessInfo) loadData(businessInfo);
  }, [businessInfo, loadData]);

  return (
    <div className="min-h-[500px]">
      <header className="border-b border-border pb-6 mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Configuración PDF</h1>
        <p className="mt-2 text-base text-muted-foreground">
          Personalizá la orden de servicio que se genera para cada reparación
        </p>
      </header>

      <div className="space-y-6 pb-8">
        <Section icon={<Building2 size={16} />} title="Datos que aparecen en el PDF">
          <p className="text-xs text-muted-foreground mb-3">
            Estos datos se toman de <strong>Perfil del negocio</strong>. Editalos desde ahí.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ReadOnlyItem icon={Building2} label="Negocio" value={data.companyName} />
            <ReadOnlyItem icon={Mail} label="Email" value={data.companyEmail} />
            <ReadOnlyItem icon={Phone} label="Teléfono" value={data.companyPhone} />
            <ReadOnlyItem icon={CreditCard} label="CUIT/CUIL" value={data.companyCuit} />
            <ReadOnlyItem icon={MapPin} label="Dirección" value={data.companyAddress} />
          </div>
        </Section>

        <Section icon={<Shield size={16} />} title="Términos de garantía">
          <TextareaField
            label="Términos y condiciones de garantía"
            value={data.warrantyTerms}
            onChange={v => handleChange('warrantyTerms', v)}
            rows={4}
            placeholder="Ej. La garantía cubre defectos de fabricación y mano de obra por 12 meses..."
          />
        </Section>

        <Section icon={<Palette size={16} />} title="Marca de agua">
          <div className="flex items-center justify-between">
            <Label className="text-sm text-foreground">Mostrar marca de agua (usa el logo del negocio)</Label>
            <Switch checked={data.showWatermark} onCheckedChange={v => handleChange('showWatermark', v)} aria-label="Activar marca de agua" />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            La marca de agua se superpondrá sobre la orden de servicio usando el logo cargado.
          </p>
        </Section>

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

function ReadOnlyItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value?: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
      <Icon size={14} className="text-muted-foreground shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground truncate">{value || '-'}</p>
      </div>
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

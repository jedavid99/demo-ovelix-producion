import { useState, useEffect, useCallback } from 'react';
import { Download, Save, RotateCcw, Building2, User, Smartphone, FileText, Shield, Palette, Upload, X, Loader2 } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Switch } from '@/shared/components/ui/switch';
import { toast } from '@/shared/components/ui/use-toast';
import api from '@/services/api';
import { useUpload } from '@/shared/hooks/useUpload';
import type { ServiceOrderData } from '../../types/pdfConfig/pdfConfig.types';
import { defaultData } from '../../constants/pdfConfig/pdfConfig.constants';

export default function PDFConfigPage() {
  const [data, setData] = useState<ServiceOrderData>(defaultData);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const { upload, uploading } = useUpload({ folder: 'business/logo' });

  useEffect(() => {
    api.get('/business-info')
      .then((res) => {
        const info = res.data?.data || res.data;
        const pdfCfg = info?.pdf_config || {};
        setData(prev => ({
          ...prev,
          companyName: info?.nombre_negocio || prev.companyName,
          companyAddress: pdfCfg.companyAddress || info?.direccion || prev.companyAddress,
          companyPhone: pdfCfg.companyPhone || info?.telefono || prev.companyPhone,
          companyEmail: pdfCfg.companyEmail || info?.email || prev.companyEmail,
          companyCuit: pdfCfg.companyCuit || info?.cuit || prev.companyCuit,
          companyLogo: pdfCfg.companyLogo || info?.logo_url || prev.companyLogo,
          warrantyMonths: pdfCfg.warrantyMonths || prev.warrantyMonths,
          warrantyTerms: pdfCfg.warrantyTerms || prev.warrantyTerms,
          showWatermark: pdfCfg.showWatermark ?? prev.showWatermark,
          watermarkUrl: pdfCfg.watermarkUrl || prev.watermarkUrl,
          clientId: pdfCfg.clientId || prev.clientId,
          technicianName: pdfCfg.technicianName || prev.technicianName,
        }));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleChange = useCallback(<K extends keyof ServiceOrderData>(key: K, value: ServiceOrderData[K]) => {
    setData(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleLogoUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await upload(file);
    if (result) {
      handleChange('companyLogo', result.url);
    }
  }, [upload, handleChange]);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      await api.put('/business-info', {
        nombre_negocio: data.companyName,
        direccion: data.companyAddress,
        telefono: data.companyPhone,
        email: data.companyEmail,
        pdf_config: {
          companyAddress: data.companyAddress,
          companyPhone: data.companyPhone,
          companyEmail: data.companyEmail,
          companyCuit: data.companyCuit,
          companyLogo: data.companyLogo,
          warrantyMonths: data.warrantyMonths,
          warrantyTerms: data.warrantyTerms,
          showWatermark: data.showWatermark,
          primaryColor: '#003fb1',
          clientId: data.clientId,
          technicianName: data.technicianName,
        },
      });
      toast({ title: 'Guardado', description: 'Configuración PDF actualizada.' });
    } catch {
      toast({ title: 'Error', description: 'No se pudo guardar.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  }, [data]);

  const handleDownloadPDF = useCallback(async () => {
    setDownloading(true);
    try {
      const response = await api.post('/repairs/generate-config-pdf', {
        companyName: data.companyName,
        companyAddress: data.companyAddress,
        companyPhone: data.companyPhone,
        companyEmail: data.companyEmail,
        companyCuit: data.companyCuit,
        companyLogo: data.companyLogo,
        orderNumber: data.orderNumber,
        orderDate: data.orderDate,
        clientName: data.clientName,
        clientPhone: data.clientPhone,
        clientId: data.clientId,
        deviceModel: data.deviceModel,
        deviceImei: data.deviceImei,
        deviceSerial: data.deviceSerial,
        repairDescription: data.repairDescription,
        totalPrice: data.totalPrice,
        warrantyMonths: data.warrantyMonths,
        warrantyTerms: data.warrantyTerms,
        technicianName: data.technicianName,
        showWatermark: data.showWatermark,
      }, { responseType: 'blob' });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'configuracion-orden-servicio.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast({ title: 'PDF descargado', description: 'configuracion-orden-servicio.pdf' });
    } catch {
      toast({ title: 'Error', description: 'No se pudo generar el PDF.', variant: 'destructive' });
    } finally {
      setDownloading(false);
    }
  }, [data]);

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Cargando configuración...</div>;
  }

  return (
    <div className="space-y-6 pb-24 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Configuración PDF</h1>
        <p className="text-sm text-muted-foreground">Editá los datos de la plantilla y descargá el PDF de ejemplo.</p>
      </div>

      {/* Logo */}
      <Section icon={<Building2 size={16} />} title="Logo del negocio">
        <div className="flex items-start gap-4">
          {data.companyLogo ? (
            <div className="relative shrink-0">
              <img src={data.companyLogo} alt="Logo" className="w-20 h-20 object-contain border border-border rounded-lg" />
              <button type="button" onClick={() => handleChange('companyLogo', '')}
                className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-0.5 hover:bg-destructive/80 transition-colors">
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div className="w-20 h-20 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20 shrink-0">
              {uploading ? (
                <Loader2 className="w-5 h-5 text-primary animate-spin" />
              ) : (
                <Upload className="w-5 h-5 text-primary" />
              )}
            </div>
          )}
          <div className="flex-1 space-y-2">
            <Label className="text-xs text-muted-foreground">Subir logo</Label>
            <Input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleLogoUpload} disabled={uploading} className="w-full" />
            <p className="text-xs text-muted-foreground">PNG o JPG, mínimo 200x200px.</p>
          </div>
        </div>
      </Section>

      {/* Cliente */}
      <Section icon={<User size={16} />} title="Cliente (muestra)">
        <Field label="Nombre" value={data.clientName} onChange={v => handleChange('clientName', v)} />
        <Field label="DNI" value={data.clientId} onChange={v => handleChange('clientId', v)} />
        <Field label="Teléfono" value={data.clientPhone} onChange={v => handleChange('clientPhone', v)} />
      </Section>

      {/* Dispositivo */}
      <Section icon={<Smartphone size={16} />} title="Dispositivo (muestra)">
        <Field label="Modelo" value={data.deviceModel} onChange={v => handleChange('deviceModel', v)} />
        <Field label="IMEI / N/S" value={data.deviceImei} onChange={v => handleChange('deviceImei', v)} />
        <Field label="Serie" value={data.deviceSerial} onChange={v => handleChange('deviceSerial', v)} />
      </Section>

      {/* Problema */}
      <Section icon={<FileText size={16} />} title="Problema (muestra)">
        <TextareaField label="Descripción" value={data.repairDescription} onChange={v => handleChange('repairDescription', v)} rows={3} />
      </Section>

      {/* Total */}
      <Section icon={<FileText size={16} />} title="Precio (muestra)">
        <Field label="Total estimado" value={data.totalPrice} onChange={v => handleChange('totalPrice', v)} prefix="$" />
      </Section>

      {/* Garantía */}
      <Section icon={<Shield size={16} />} title="Garantía">
        <TextareaField label="Términos" value={data.warrantyTerms} onChange={v => handleChange('warrantyTerms', v)} rows={3} />
      </Section>

      {/* Técnico */}
      <Section icon={<User size={16} />} title="Técnico (muestra)">
        <Field label="Nombre del técnico" value={data.technicianName} onChange={v => handleChange('technicianName', v)} />
      </Section>

      {/* Marca de agua */}
      <Section icon={<Palette size={16} />} title="Marca de agua">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Mostrar marca de agua (usa el logo del negocio)</Label>
          <Switch checked={data.showWatermark} onCheckedChange={v => handleChange('showWatermark', v)} />
        </div>
      </Section>

      {/* Acciones */}
      <div className="flex gap-3 pt-2">
        <Button onClick={handleSave} disabled={saving} className="flex-1">
          <Save size={16} className="mr-2" />
          {saving ? 'Guardando...' : 'Guardar configuración'}
        </Button>
        <Button onClick={handleDownloadPDF} disabled={downloading} variant="outline" className="flex-1">
          <Download size={16} className="mr-2" />
          {downloading ? 'Generando...' : 'Ver PDF de ejemplo'}
        </Button>
        <Button onClick={() => setData(defaultData)} variant="outline" size="icon">
          <RotateCcw size={16} />
        </Button>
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

function Field({ label, value, onChange, prefix, placeholder }: { label: string; value: string; onChange: (v: string) => void; prefix?: string; placeholder?: string }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex">
        {prefix && <span className="flex items-center px-2 bg-muted border border-r-0 border-input rounded-l-md text-sm text-muted-foreground">{prefix}</span>}
        <Input
          value={value}
          onChange={e => onChange(e.target.value)}
          className={prefix ? 'rounded-l-none' : ''}
          placeholder={placeholder}
        />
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

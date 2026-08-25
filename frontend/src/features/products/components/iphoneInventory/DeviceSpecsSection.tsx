import { useMemo } from 'react';
import { Smartphone, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Label } from '@/shared/components/ui/label';
import { MODELS, getModelSpecs } from '../../constants/iphoneInventory/inventory.constants';
import type { IPhoneFormData } from '../../types/iphoneInventory/inventory.types';

interface DeviceSpecsSectionProps {
  formData: IPhoneFormData;
  errors: Record<string, string>;
  onFieldChange: (field: keyof IPhoneFormData, value: string) => void;
}

export const DeviceSpecsSection = ({ formData, errors, onFieldChange }: DeviceSpecsSectionProps) => {
  const spec = useMemo(() => getModelSpecs(formData.model), [formData.model])
  const storageOptions = spec?.storage ?? []
  const colorOptions = spec?.colors ?? []

  const handleModelChange = (newModel: string) => {
    onFieldChange('model', newModel)
    const newSpec = getModelSpecs(newModel)
    if (newSpec) {
      if (!newSpec.storage.includes(formData.storage)) {
        onFieldChange('storage', newSpec.storage[0])
      }
      if (!newSpec.colors.find(c => c.value === formData.color)) {
        onFieldChange('color', newSpec.colors[0]?.value ?? '')
      }
    }
  }

  return (
    <Card>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Smartphone size={18} className="text-primary" />
          <h2 className="text-sm font-bold text-foreground">1. Modelo y especificaciones</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label htmlFor="model" className="text-xs font-semibold">Modelo</Label>
            <select id="model" value={formData.model} onChange={(e) => handleModelChange(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20">
              {MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            {errors.model && <p className="text-[10px] text-destructive flex items-center gap-1"><AlertCircle size={12} /> {errors.model}</p>}
          </div>
          <div className="space-y-1">
            <Label htmlFor="storage" className="text-xs font-semibold">Capacidad</Label>
            <select id="storage" value={formData.storage} onChange={(e) => onFieldChange('storage', e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20">
              {storageOptions.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.storage && <p className="text-[10px] text-destructive flex items-center gap-1"><AlertCircle size={12} /> {errors.storage}</p>}
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Color</Label>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((c) => (
                <button key={c.value} onClick={() => onFieldChange('color', c.value)}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border transition-all"
                  style={{ borderColor: formData.color === c.value ? c.hex : undefined, backgroundColor: formData.color === c.value ? `${c.hex}15` : undefined }}>
                  <span className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0" style={{ backgroundColor: c.hex }} />
                  <span className={formData.color === c.value ? 'font-medium text-foreground' : 'text-muted-foreground'}>{c.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Condición</Label>
            <div className="flex gap-2">
              {(['New', 'Refurbished'] as const).map((cond) => (
                <button key={cond} onClick={() => onFieldChange('condition', cond)}
                  className={`flex-1 py-1.5 px-3 text-xs font-medium rounded-lg border transition-all ${formData.condition === cond ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
                  {cond === 'New' ? 'Nuevo' : 'Reacondicionado'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

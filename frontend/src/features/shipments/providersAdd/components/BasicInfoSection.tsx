import { Info } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { FormSection } from './FormSection';
import { FormInputField } from './FormInputField';
import { TIPO_MERCANCIA_OPTIONS } from '../constants';
import type { ProviderFormData } from '../types';

interface BasicInfoSectionProps {
  form: ProviderFormData;
  errors: Record<string, string>;
  onChange: (field: string, value: any) => void;
}

export function BasicInfoSection({ form, errors, onChange }: BasicInfoSectionProps) {
  const toggleMercancia = (value: string) => {
    const current = form.tipoMercancia ? form.tipoMercancia.split(',').filter(Boolean) : [];
    const next = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onChange('tipoMercancia', next.join(','));
  };

  const selected = form.tipoMercancia ? form.tipoMercancia.split(',').filter(Boolean) : [];

  return (
    <FormSection icon={<Info size={18} className="text-primary" />} title="Información básica" index={0}>
      <FormInputField
        id="businessName" label="Nombre del negocio" required spanFull
        value={form.businessName}
        onChange={v => onChange('businessName', v)}
        placeholder="Ej. Soluciones Tecnológicas Globales"
        error={errors.businessName}
      />
      <FormInputField
        id="taxId" label="CUIL / CUIT"
        value={form.taxId}
        onChange={v => onChange('taxId', v)}
        placeholder="20-12345678-9"
      />
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">
          Tipo de mercancía que vende
        </label>
        <p className="text-[10px] text-muted-foreground">Seleccioná una o más opciones</p>
        <div className="flex flex-wrap gap-1.5">
          {TIPO_MERCANCIA_OPTIONS.map(opt => {
            const isSelected = selected.includes(opt.value);
            return (
              <Badge
                key={opt.value}
                variant={isSelected ? 'default' : 'outline'}
                className={`cursor-pointer transition-all duration-150 text-[10px] font-medium px-2.5 py-0.5 rounded-lg ${
                  isSelected
                    ? 'shadow-sm'
                    : 'hover:bg-primary/10 hover:border-primary/30'
                }`}
                onClick={() => toggleMercancia(opt.value)}
              >
                {opt.label}
              </Badge>
            );
          })}
        </div>
      </div>
    </FormSection>
  );
}

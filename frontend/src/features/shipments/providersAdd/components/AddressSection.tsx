import { MapPin } from 'lucide-react';
import { Label } from '@/shared/components/ui/label';
import { Badge } from '@/shared/components/ui/badge';
import { FormSection } from './FormSection';
import { FormInputField } from './FormInputField';
import { TERMINOS_ENVIO_OPTIONS, LEAD_TIME_OPTIONS, FORMAS_PAGO_OPTIONS } from '../constants';
import type { ProviderFormData } from '../types';

interface AddressSectionProps {
  form: ProviderFormData;
  errors: Record<string, string>;
  onChange: (field: string, value: any) => void;
}

export function AddressSection({ form, errors, onChange }: AddressSectionProps) {
  const toggleFormaPago = (value: string) => {
    const current = form.formasPago ? form.formasPago.split(',').filter(Boolean) : [];
    const next = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onChange('formasPago', next.join(','));
  };

  const selectedPagos = form.formasPago ? form.formasPago.split(',').filter(Boolean) : [];

  return (
    <FormSection icon={<MapPin size={18} className="text-primary" />} title="Dirección, envío y pago" index={3}>
      <FormInputField
        id="address" label="Dirección" required spanFull
        value={form.address}
        onChange={v => onChange('address', v)}
        placeholder="Calle, número, barrio"
        error={errors.address}
      />
      <FormInputField
        id="city" label="Ciudad" required
        value={form.city}
        onChange={v => onChange('city', v)}
        placeholder="Buenos Aires"
        error={errors.city}
      />
      <FormInputField
        id="postal" label="Código postal"
        value={form.postal}
        onChange={v => onChange('postal', v)}
        placeholder="C1000"
      />
      <div className="space-y-1">
        <Label htmlFor="terminosEnvio" className="text-xs font-semibold">Términos de envío</Label>
        <select
          id="terminosEnvio"
          value={form.terminosEnvio}
          onChange={e => onChange('terminosEnvio', e.target.value)}
          className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
        >
          <option value="">Seleccionar...</option>
          {TERMINOS_ENVIO_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="leadTime" className="text-xs font-semibold">Tiempo de entrega</Label>
        <select
          id="leadTime"
          value={form.leadTime}
          onChange={e => onChange('leadTime', e.target.value)}
          className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
        >
          <option value="">Seleccionar...</option>
          {LEAD_TIME_OPTIONS.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold">Formas de pago que acepta</Label>
        <p className="text-[10px] text-muted-foreground">Seleccioná una o más opciones</p>
        <div className="flex flex-wrap gap-1.5">
          {FORMAS_PAGO_OPTIONS.map(opt => {
            const isSelected = selectedPagos.includes(opt.value);
            return (
              <Badge
                key={opt.value}
                variant={isSelected ? 'default' : 'outline'}
                className={`cursor-pointer transition-all duration-150 text-[10px] font-medium px-2.5 py-0.5 rounded-lg ${
                  isSelected
                    ? 'shadow-sm'
                    : 'hover:bg-primary/10 hover:border-primary/30'
                }`}
                onClick={() => toggleFormaPago(opt.value)}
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

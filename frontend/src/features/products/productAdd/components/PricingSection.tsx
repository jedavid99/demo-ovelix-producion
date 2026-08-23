import { useMemo } from 'react';
import { TrendingUp, Calculator } from 'lucide-react';
import { Label } from '@/shared/components/ui/label';
import { FormSection } from './FormSection';
import { formatCurrency } from '@/utils/currency';
import type { ProductFormData } from '../types';
import type { TaxRate } from '@/features/settings/types/settings.types';

interface Props {
  form: ProductFormData;
  onChange: (field: keyof ProductFormData, value: string) => void;
  taxRates: TaxRate[];
}

export function PricingSection({ form, onChange, taxRates }: Props) {
  const cost = parseFloat(form.costo_unitario) || 0;
  const price = parseFloat(form.precio_venta) || 0;
  const profit = price - cost;

  const activeRates = useMemo(
    () => taxRates.filter(r => r.activo && (r.porcentaje ?? 0) > 0),
    [taxRates],
  );

  const selectedRateId = useMemo(() => {
    if (cost <= 0) return null;
    const found = activeRates.find(r => {
      const calc = cost * (1 + r.porcentaje / 100);
      return Math.abs(calc - price) < 0.01;
    });
    return found?.id ?? null;
  }, [cost, price, activeRates]);

  return (
    <FormSection title="Precios" index={6}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="costo_unitario" className="text-[10px] font-bold">Costo de compra *</Label>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">$</span>
            <input
              id="costo_unitario"
              type="number"
              min={0}
              step="0.01"
              value={form.costo_unitario}
              onChange={e => onChange('costo_unitario', e.target.value)}
              placeholder="0.00"
              className="w-full h-8 pl-6 pr-2.5 rounded-lg border border-input bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
        </div>
        <div className="space-y-1">
          <Label htmlFor="precio_venta" className="text-[10px] font-bold">Precio de venta *</Label>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">$</span>
            <input
              id="precio_venta"
              type="number"
              min={0}
              step="0.01"
              value={form.precio_venta}
              onChange={e => onChange('precio_venta', e.target.value)}
              placeholder="0.00"
              className="w-full h-8 pl-6 pr-2.5 rounded-lg border border-input bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
        </div>
      </div>

      {activeRates.length > 0 && (
        <div className="mt-2.5 rounded-lg border border-border bg-muted/40 p-2.5 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <Calculator size={12} className="shrink-0 text-muted-foreground" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
              Seleccionar margen
            </span>
          </div>
          <div className="space-y-1">
            {activeRates.map(rate => {
              const precioCalc = cost > 0 ? cost * (1 + rate.porcentaje / 100) : 0;
              const isSelected = selectedRateId === rate.id;
              return (
                <div
                  key={rate.id}
                  onClick={() => { if (cost > 0) onChange('precio_venta', precioCalc.toFixed(2)); }}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 cursor-pointer transition-all border ${
                    isSelected
                      ? 'border-primary bg-primary/10'
                      : 'border-transparent hover:bg-muted/60'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                      {Number(rate.porcentaje)}%
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground text-xs">{rate.nombre}</p>
                      <p className="truncate text-[10px] text-muted-foreground">
                        {rate.descripcion || 'Venta y reparaciones'}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-secondary tabular-nums text-xs shrink-0">
                    {cost > 0 ? formatCurrency(precioCalc) : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {cost > 0 && price > 0 && (
        <div className="mt-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-muted/50 border border-border">
          <TrendingUp size={12} className={profit >= 0 ? 'text-emerald-600' : 'text-destructive'} />
          <span className="text-[10px] text-muted-foreground">Ganancia:</span>
          <span className={`text-xs font-bold ${profit >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>
            {formatCurrency(profit)}
          </span>
        </div>
      )}
    </FormSection>
  );
}

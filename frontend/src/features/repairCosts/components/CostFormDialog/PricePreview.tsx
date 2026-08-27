import { useMemo } from 'react';
import { Calculator } from 'lucide-react';
import type { RepairCostPricing, TaxRate } from '../../types/repairCosts.types';

interface PricePreviewProps {
  base: number;
  rates: TaxRate[];
}

const formatARS = (n: number) =>
  '$ ' + n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function PricePreview({ base, rates }: PricePreviewProps) {
  const pricing = useMemo<RepairCostPricing[]>(
    () =>
      rates
        .filter((r) => r.activo && Number(r.porcentaje) > 0)
        .map((r) => ({
          id: r.id,
          nombre: r.nombre,
          porcentaje: Number(r.porcentaje),
          finalPrice: Math.round(base * (1 + Number(r.porcentaje) / 100) * 100) / 100,
        })),
    [base, rates],
  );

  const valid = !Number.isNaN(base) && base >= 0;

  if (pricing.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/30 p-2.5 flex items-start gap-2">
        <Calculator size={13} className="mt-0.5 shrink-0 text-muted-foreground" />
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          El cliente pagará el precio base. Agregá porcentajes en{' '}
          <span className="font-semibold text-foreground">Configuración → Porcentajes</span> para ver el cálculo.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-2.5 space-y-1.5">
      <div className="flex items-center gap-1.5">
        <Calculator size={12} className="shrink-0 text-muted-foreground" />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Precio al cliente
        </span>
      </div>
      {pricing.map((p) => (
        <div key={p.id} className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-muted-foreground">
            {p.nombre} <span className="text-muted-foreground/60">(+{p.porcentaje}%)</span>
          </span>
          <span className="text-[11px] font-bold text-secondary tabular-nums">
            {valid ? formatARS(p.finalPrice) : '—'}
          </span>
        </div>
      ))}
    </div>
  );
}

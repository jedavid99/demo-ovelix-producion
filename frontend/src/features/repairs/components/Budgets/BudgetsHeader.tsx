import React from 'react';
import { Download, Plus } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface BudgetsHeaderProps {
  onExport: () => void;
  onNewBudget: () => void;
  hasBudgets: boolean;
}

export const BudgetsHeader: React.FC<BudgetsHeaderProps> = ({
  onExport,
  onNewBudget,
  hasBudgets,
}) => {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary mb-1">
          Operacion · Taller
        </p>
        <h1 className="text-[22px] font-bold tracking-tight text-foreground leading-none">
          Presupuestos
        </h1>
        <p className="text-[13px] text-muted-foreground mt-1">
          Cotizaciones, presupuestos y presupuestos para aseguradoras
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={onExport}
          variant="outline"
          size="sm"
          className="h-8 text-xs"
          disabled={!hasBudgets}
        >
          <Download className="h-3.5 w-3.5 mr-1.5" />
          Exportar CSV
        </Button>
        <Button
          onClick={onNewBudget}
          size="sm"
          className="h-8 text-xs shadow-sm"
        >
          <Plus className="h-3.5 w-3.5 mr-1.5" />
          Nuevo presupuesto
        </Button>
      </div>
    </div>
  );
};

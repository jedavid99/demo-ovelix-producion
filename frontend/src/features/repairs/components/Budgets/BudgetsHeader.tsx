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
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Presupuestos</h1>
        <p className="text-sm text-muted-foreground">Cotizaciones, presupuestos y presupuestos para aseguradoras</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button onClick={onExport} variant="outline" size="sm" className="gap-2" disabled={!hasBudgets}>
          <Download className="h-4 w-4" />
          Exportar CSV
        </Button>
        <Button onClick={onNewBudget} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo presupuesto
        </Button>
      </div>
    </div>
  );
};

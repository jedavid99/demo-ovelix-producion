import React from 'react';
import { Receipt, Clock, CheckCircle, DollarSign } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { formatCurrency } from './Budgets.types';

interface BudgetsKPIsProps {
  totalBudgets: number;
  totalPending: number;
  totalApproved: number;
  totalValue: number;
}

export const BudgetsKPIs: React.FC<BudgetsKPIsProps> = ({
  totalBudgets,
  totalPending,
  totalApproved,
  totalValue,
}) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <Card className="transition-colors hover:bg-muted/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Receipt className="h-4.5 w-4.5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-2xl font-bold text-foreground tabular-nums">{totalBudgets}</p>
              <p className="text-xs text-muted-foreground truncate">Total</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="transition-colors hover:bg-muted/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
              <Clock className="h-4.5 w-4.5 text-amber-500" />
            </div>
            <div className="min-w-0">
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">{totalPending}</p>
              <p className="text-xs text-muted-foreground truncate">Pendientes</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="transition-colors hover:bg-muted/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
              <CheckCircle className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{totalApproved}</p>
              <p className="text-xs text-muted-foreground truncate">Aprobados</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="transition-colors hover:bg-muted/50 bg-primary/[0.03] border-primary/20">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <DollarSign className="h-4.5 w-4.5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-bold text-primary tabular-nums leading-tight truncate">{formatCurrency(totalValue)}</p>
              <p className="text-xs text-muted-foreground truncate">Valor total</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

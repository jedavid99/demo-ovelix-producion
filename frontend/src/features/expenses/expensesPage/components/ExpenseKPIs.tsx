import { DollarSign, Clock, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { formatCurrency } from '@/utils/currency';
import { getCategoryLabel } from '../../constants';

interface ExpenseKPIsProps {
  totalMonth: number;
  pendingCount: number;
  pendingApproval: number;
  totalSpent?: number;
  topCategory?: string | null;
}

export function ExpenseKPIs({ totalMonth, pendingCount, totalSpent, topCategory }: ExpenseKPIsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card variant="interactive" className="hover:shadow-md transition-all duration-200">
        <CardContent className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-primary" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total gastado</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{formatCurrency(totalSpent ?? totalMonth)}</p>
          <p className="text-xs text-muted-foreground mt-1">Suma de todos los gastos</p>
        </CardContent>
      </Card>
      <Card variant="interactive" className="hover:shadow-md transition-all duration-200">
        <CardContent className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-9 w-9 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-orange-500" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pendientes</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{pendingCount}</p>
          <p className="text-xs text-muted-foreground mt-1">Gastos sin pagar</p>
        </CardContent>
      </Card>
      <Card variant="interactive" className="hover:shadow-md transition-all duration-200">
        <CardContent className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Categoría principal</p>
          </div>
          <p className="text-2xl font-bold text-foreground truncate">{getCategoryLabel(topCategory) || '—'}</p>
          <p className="text-xs text-muted-foreground mt-1">Mayor gasto del período</p>
        </CardContent>
      </Card>
    </div>
  );
}

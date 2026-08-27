import React from 'react';
import { Receipt, Clock, CheckCircle, DollarSign, ArrowUpRight } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { formatCurrency } from './Budgets.types';

interface KPIItem {
  label: string;
  value: string | number;
  icon: React.ElementType;
  accent: string;
  iconBg: string;
  iconColor: string;
  sub?: string;
}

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
  const items: KPIItem[] = [
    {
      label: 'Total',
      value: totalBudgets,
      icon: Receipt,
      accent: 'border-l-primary',
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary',
      sub: 'presupuestos',
    },
    {
      label: 'Pendientes',
      value: totalPending,
      icon: Clock,
      accent: 'border-l-amber-500',
      iconBg: 'bg-amber-500/10',
      iconColor: 'text-amber-600',
      sub: 'esperando',
    },
    {
      label: 'Aprobados',
      value: totalApproved,
      icon: CheckCircle,
      accent: 'border-l-emerald-500',
      iconBg: 'bg-emerald-500/10',
      iconColor: 'text-emerald-600',
      sub: 'activos',
    },
    {
      label: 'Recaudado',
      value: formatCurrency(totalValue),
      icon: DollarSign,
      accent: 'border-l-primary',
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary',
      sub: 'valor total',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <Card
            key={it.label}
            className={`border-l-4 ${it.accent} transition-shadow cursor-pointer hover:shadow-sm`}
          >
            <CardContent className="p-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground">
                    {it.label}
                  </p>
                  <p className="text-[22px] font-bold leading-none tracking-tight mt-1.5 tabular-nums">
                    {it.value}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
                    <ArrowUpRight className="h-2.5 w-2.5" />
                    {it.sub}
                  </p>
                </div>
                <div className={`h-6 w-6 rounded-md flex items-center justify-center ${it.iconBg}`}>
                  <Icon className={`h-3.5 w-3.5 ${it.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

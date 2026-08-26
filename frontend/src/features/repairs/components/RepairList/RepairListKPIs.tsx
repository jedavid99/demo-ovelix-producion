import { Clock, AlertCircle, CheckCircle, DollarSign, ArrowUpRight } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';

interface RepairListKPIsProps {
  pendingToday: number;
  expiringSoon: number;
  readyToPickup: number;
  totalRevenue: number;
  onSelect?: (filter: string) => void;
  activeFilter?: string;
}

export const RepairListKPIs: React.FC<RepairListKPIsProps> = ({ pendingToday, expiringSoon, readyToPickup, totalRevenue, onSelect, activeFilter }) => {
  const formatARS = (n: number) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
  const items = [
    { label: 'Ingresados', value: pendingToday, sub: 'hoy · por diagnosticar', icon: Clock, accent: 'border-l-primary', filter: 'INGRESADO', iconBg: 'bg-primary/10', iconColor: 'text-primary' },
    { label: 'Esperando repuesto', value: expiringSoon, sub: 'local + importación', icon: AlertCircle, accent: 'border-l-amber-500', filter: 'ESPERANDO_REPUESTO_LOCAL', iconBg: 'bg-amber-500/10', iconColor: 'text-amber-600' },
    { label: 'Listos', value: readyToPickup, sub: 'para retirar', icon: CheckCircle, accent: 'border-l-emerald-500', filter: 'LISTO_PARA_RETIRAR', iconBg: 'bg-emerald-500/10', iconColor: 'text-emerald-600' },
    { label: 'Recaudado', value: formatARS(totalRevenue), sub: 'entregados', icon: DollarSign, accent: 'border-l-primary', filter: 'ENTREGADO_AL_CLIENTE', iconBg: 'bg-primary/10', iconColor: 'text-primary' },
  ] as const;

  return (
    <div data-tour="kpi" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map((it) => {
        const isActive = activeFilter === it.filter;
        return (
          <Card
            key={it.label}
            onClick={() => onSelect?.(it.filter)}
            className={`border-l-4 ${it.accent} hover:shadow-sm transition-shadow cursor-pointer ${isActive ? 'ring-1 ring-primary/30 shadow-sm' : ''}`}
          >
            <CardContent className="p-3.5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground leading-none">{it.label}</p>
                <div className={`h-6 w-6 rounded-md ${it.iconBg} flex items-center justify-center`}>
                  <it.icon className={`h-3.5 w-3.5 ${it.iconColor}`} />
                </div>
              </div>
              <p className="text-[22px] font-bold leading-none tracking-tight">{it.value}</p>
              <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
                {it.sub} {onSelect && <ArrowUpRight className="h-3 w-3 opacity-60" />}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

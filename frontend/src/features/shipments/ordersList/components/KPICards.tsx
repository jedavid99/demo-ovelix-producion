import { motion } from 'framer-motion';
import { Clock, DollarSign, Truck, Building2 } from 'lucide-react';
import { formatCurrency } from '../constants';

interface KPICardsProps {
  pendingOrders: number;
  thisMonthTotal: number;
  nextDeliveryLabel: string;
  activeProviders: number;
}

const kpis = [
  { key: 'pending', label: 'Pendientes', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-500/10' },
  { key: 'total', label: 'Total mes', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
  { key: 'delivery', label: 'Próxima entrega', icon: Truck, color: 'text-blue-600', bg: 'bg-blue-500/10' },
  { key: 'providers', label: 'Proveedores', icon: Building2, color: 'text-violet-600', bg: 'bg-violet-500/10' },
] as const;

export function KPICards({ pendingOrders, thisMonthTotal, nextDeliveryLabel, activeProviders }: KPICardsProps) {
  const values: Record<string, string> = {
    pending: String(pendingOrders),
    total: formatCurrency(thisMonthTotal),
    delivery: nextDeliveryLabel,
    providers: String(activeProviders),
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <motion.div
            key={kpi.key}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="bg-card rounded-xl border border-border/60 shadow-sm p-3"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{kpi.label}</p>
              <div className={`p-1.5 rounded-lg ${kpi.bg}`}>
                <Icon size={12} className={kpi.color} />
              </div>
            </div>
            <p className="text-lg font-black text-foreground">{values[kpi.key]}</p>
          </motion.div>
        );
      })}
    </div>
  );
}

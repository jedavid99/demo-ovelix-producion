import { motion } from 'framer-motion';
import { Package, Filter, AlertCircle, DollarSign } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { formatCurrency } from '@/utils/currency';
import type { StockItem } from '@/types/stock.types';

interface KpiCard {
  label: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  trend?: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: 'spring', stiffness: 350, damping: 24, mass: 0.8 },
  },
};

interface Props {
  items: StockItem[];
  loading?: boolean;
}

export const StockKPICards = ({ items, loading }: Props) => {
  const totalItems = items.length;
  const totalCategories = new Set(items.map(i => i.categoria)).size;
  const lowStockItems = items.filter(i => i.stock_actual > 0 && i.stock_actual <= i.stock_minimo).length;
  const totalValue = items.reduce((sum, i) => sum + i.precio_venta * i.stock_actual, 0);

  const kpiData: KpiCard[] = [
    {
      label: 'Productos',
      value: loading ? '—' : totalItems,
      icon: Package,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Categorías',
      value: loading ? '—' : totalCategories,
      icon: Filter,
      color: 'text-indigo-600 dark:text-indigo-400',
      bgColor: 'bg-indigo-50 dark:bg-indigo-950/40',
    },
    {
      label: 'Stock bajo',
      value: loading ? '—' : lowStockItems,
      icon: AlertCircle,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-950/40',
    },
    {
      label: 'Valor total',
      value: loading ? '—' : formatCurrency(totalValue),
      icon: DollarSign,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/40',
    },
  ];

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {kpiData.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <motion.div key={idx} variants={cardVariants} whileHover={{ y: -2, transition: { duration: 0.2 } }}>
            <Card className="border-border/50 shadow-sm h-full hover:shadow-md transition-shadow duration-200">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">{kpi.label}</p>
                    <p className="text-2xl font-bold mt-1.5 tabular-nums">{kpi.value}</p>
                  </div>
                  <div className={`p-2 rounded-xl ${kpi.bgColor} shrink-0`}>
                    <Icon size={18} className={kpi.color} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
};

import { motion } from 'framer-motion';
import { Receipt } from 'lucide-react';
import { formatCurrency } from '../constants';

interface OrderSummaryProps {
  subtotal: number;
  total: number;
  ivaRate: number;
}

export function OrderSummary({ subtotal, total, ivaRate }: OrderSummaryProps) {
  const iva = subtotal * ivaRate;
  const ivaPercent = Math.round(ivaRate * 100);

  return (
    <div className="bg-card border border-border/60 rounded-xl shadow-sm overflow-hidden">
      {/* Section header */}
      <div className="flex items-center gap-2.5 px-5 pt-4 pb-2">
        <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary/10 text-primary text-[11px] font-black">3</div>
        <Receipt size={14} className="text-muted-foreground" />
        <span className="text-xs font-bold tracking-tight text-foreground">Resumen</span>
      </div>

      <div className="px-5 pb-5">
        <div className="bg-muted/30 border border-border/40 rounded-lg p-4 space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Subtotal</span>
            <span className="text-xs font-mono">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">IVA ({ivaPercent}%)</span>
            <span className="text-xs font-mono">{formatCurrency(iva)}</span>
          </div>
          <div className="border-t border-border/50 pt-2.5 flex justify-between items-center">
            <span className="text-sm font-bold text-foreground">Total</span>
            <motion.span
              key={total}
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              className="text-sm font-black text-primary font-mono"
            >
              {formatCurrency(total)}
            </motion.span>
          </div>
        </div>
      </div>
    </div>
  );
}

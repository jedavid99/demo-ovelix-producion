import { motion } from 'framer-motion';
import { Package } from 'lucide-react';
import { formatCurrency } from '../constants';
import type { OrderItem } from '../types';

interface ProductsTableProps {
  items: OrderItem[];
  total: number;
}

export function ProductsTable({ items, total }: ProductsTableProps) {
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const iva = total - subtotal;

  return (
    <div className="bg-card border border-border/60 rounded-xl shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 px-5 pt-4 pb-2">
        <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary/10 text-primary text-[11px] font-black">2</div>
        <Package size={14} className="text-muted-foreground" />
        <span className="text-xs font-bold tracking-tight text-foreground">Productos</span>
        <span className="text-[10px] text-muted-foreground font-mono">({items.length})</span>
      </div>

      <div className="px-5 pb-5">
        <div className="bg-muted/30 border border-border/40 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border/40 bg-muted/30">
                <th className="text-left px-3 py-2 font-bold text-muted-foreground">Producto</th>
                <th className="text-center px-3 py-2 font-bold text-muted-foreground w-20">Cant.</th>
                <th className="text-right px-3 py-2 font-bold text-muted-foreground w-28">P. Unitario</th>
                <th className="text-right px-3 py-2 font-bold text-muted-foreground w-28">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <motion.tr
                  key={item.id}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="border-b border-border/20 hover:bg-muted/20 transition-colors"
                >
                  <td className="px-3 py-2">
                    <span className="font-semibold text-foreground">{item.productName}</span>
                  </td>
                  <td className="px-3 py-2 text-center font-mono">{item.quantity}</td>
                  <td className="px-3 py-2 text-right font-mono text-muted-foreground">{formatCurrency(item.unitPrice)}</td>
                  <td className="px-3 py-2 text-right font-mono font-semibold text-foreground">{formatCurrency(item.subtotal)}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>

          {/* Summary rows */}
          <div className="border-t border-border/40 px-3 py-2 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-mono">{formatCurrency(subtotal)}</span>
            </div>
            {iva > 0 && (
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">IVA</span>
                <span className="font-mono">{formatCurrency(iva)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold pt-1.5 border-t border-border/40">
              <span className="text-foreground">Total</span>
              <span className="font-mono text-primary">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

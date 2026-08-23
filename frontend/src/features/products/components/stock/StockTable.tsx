import { motion, AnimatePresence } from 'framer-motion';
import { MoreVertical, Eye, Edit, Trash2, Package } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { Button } from '@/shared/components/ui/button';
import { formatCurrency } from '@/utils/currency';
import type { StockItem } from '@/types/stock.types';

interface StockTableProps {
  items: StockItem[];
  totalItems: number;
  onViewDetail: (item: StockItem) => void;
  onEdit: (item: StockItem) => void;
  onDelete: (item: StockItem) => void;
}

function stockStatus(item: StockItem) {
  if (item.por_encargo) return { variant: 'info' as const, label: 'Por encargo' };
  if (item.stock_actual === 0) return { variant: 'destructive' as const, label: 'Agotado' };
  if (item.stock_actual <= item.stock_minimo) return { variant: 'warning' as const, label: 'Bajo stock' };
  return { variant: 'success' as const, label: 'En stock' };
}

const CATEGORIA_COLORS: Record<string, string> = {
  pantallas: 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 ring-1 ring-blue-200 dark:ring-blue-800',
  baterias: 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 ring-1 ring-amber-200 dark:ring-amber-800',
  'puertos de carga': 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 ring-1 ring-indigo-200 dark:ring-indigo-800',
  placas: 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 ring-1 ring-purple-200 dark:ring-purple-800',
  camaras: 'bg-pink-50 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 ring-1 ring-pink-200 dark:ring-pink-800',
  accesorios: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-200 dark:ring-emerald-800',
  general: 'bg-muted text-muted-foreground ring-1 ring-border',
};

function getCategoriaColor(cat: string) {
  return CATEGORIA_COLORS[cat.toLowerCase()] || 'bg-muted text-muted-foreground ring-1 ring-border';
}

const rowVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: (i: number) => ({
    opacity: 1, x: 0,
    transition: { delay: i * 0.03, duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
  exit: { opacity: 0, x: 8, transition: { duration: 0.15 } },
};

export function StockTableSkeleton() {
  return (
    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {['Producto', 'Categoría', 'Cantidad', 'Costo', 'Precio', 'Estado', ''].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="animate-pulse">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-muted" />
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-28 rounded bg-muted" />
                      <div className="h-2.5 w-16 rounded bg-muted/60" />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3"><div className="h-5 w-16 rounded-full bg-muted" /></td>
                <td className="px-4 py-3"><div className="h-4 w-8 rounded bg-muted" /></td>
                <td className="px-4 py-3"><div className="h-4 w-16 rounded bg-muted" /></td>
                <td className="px-4 py-3"><div className="h-4 w-16 rounded bg-muted" /></td>
                <td className="px-4 py-3"><div className="h-5 w-20 rounded-full bg-muted" /></td>
                <td className="px-4 py-3"><div className="h-8 w-8 rounded bg-muted ml-auto" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const StockTable = ({ items, totalItems, onViewDetail, onEdit, onDelete }: StockTableProps) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
    className="bg-card border border-border rounded-xl shadow-sm overflow-hidden"
  >
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="border-b border-border bg-card">
            <th className="px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Producto</th>
            <th className="px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Categoría</th>
            <th className="px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Cantidad</th>
            <th className="px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Costo</th>
            <th className="px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Precio</th>
            <th className="px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Estado</th>
            <th className="px-4 py-3 text-right text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          <AnimatePresence mode="popLayout">
            {items.map((item, idx) => {
              const status = stockStatus(item);
              return (
                <motion.tr
                  key={item.id}
                  custom={idx}
                  variants={rowVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                  className="group hover:bg-muted/40 transition-colors duration-150 cursor-default"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {item.imagen_url ? (
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border">
                          <img src={item.imagen_url} alt={item.nombre} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        </div>
                      ) : (
                        <div className="h-10 w-10 rounded-lg bg-muted/60 flex items-center justify-center text-muted-foreground shrink-0 ring-1 ring-border/50">
                          <Package size={16} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate group-hover:text-primary transition-colors duration-150">{item.nombre}</p>
                        <p className="text-[11px] text-muted-foreground font-mono tracking-tight">{item.codigo}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${getCategoriaColor(item.categoria)}`}>
                      {item.categoria}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {item.por_encargo ? (
                      <span className="text-xs text-muted-foreground italic">Encargo</span>
                    ) : (
                      <span className={`tabular-nums ${item.stock_actual === 0 ? 'text-destructive font-bold' : item.stock_actual <= item.stock_minimo ? 'text-amber-600 font-semibold' : 'text-foreground'}`}>
                        {item.stock_actual}
                      </span>
                    )}
                    {!item.por_encargo && item.stock_minimo > 0 && (
                      <span className="text-[10px] text-muted-foreground/60 ml-1">/ {item.stock_minimo}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground tabular-nums">{formatCurrency(item.costo_unitario)}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-foreground tabular-nums">{formatCurrency(item.precio_venta)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={status.variant} size="sm" className="font-medium">{status.label}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                        >
                          <MoreVertical size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => onViewDetail(item)}>
                          <Eye size={14} /> Ver detalles
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => onEdit(item)}>
                          <Edit size={14} /> Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-destructive cursor-pointer" onClick={() => onDelete(item)}>
                          <Trash2 size={14} /> Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </motion.tr>
              );
            })}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
    <div className="flex items-center justify-between px-4 py-3 bg-muted/20 border-t border-border">
      <span className="text-xs text-muted-foreground">
        Mostrando <strong className="text-foreground font-semibold">{items.length}</strong> de <strong className="text-foreground font-semibold">{totalItems}</strong> productos
      </span>
    </div>
  </motion.div>
);

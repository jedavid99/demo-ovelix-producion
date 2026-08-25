import { motion, AnimatePresence } from 'framer-motion';
import { Package, Plus, Trash2, Search } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { formatCurrency } from '../constants';
import type { OrderItem } from '../types';
import type { OrderProduct } from '../../services/purchaseOrdersApi';

interface OrderItemsTableProps {
  items: OrderItem[];
  products: OrderProduct[];
  errors: Record<string, string>;
  onUpdateItem: (itemId: string, field: keyof OrderItem, value: string | number) => void;
  onRemoveItem: (itemId: string) => void;
  onAddItem: () => void;
}

export function OrderItemsTable({ items, products, errors, onUpdateItem, onRemoveItem, onAddItem }: OrderItemsTableProps) {
  return (
    <div className="bg-card border border-border/60 rounded-xl shadow-sm overflow-hidden">
      {/* Section header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary/10 text-primary text-[11px] font-black">2</div>
          <Package size={14} className="text-muted-foreground" />
          <span className="text-xs font-bold tracking-tight text-foreground">Productos</span>
          <span className="text-[10px] text-muted-foreground font-mono">({items.length})</span>
        </div>
      </div>

      <div className="px-5 pb-5 space-y-3">
        {/* Product rows */}
        <AnimatePresence mode="popLayout">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="group relative bg-muted/30 border border-border/40 rounded-lg p-3 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-start gap-3">
                {/* Row number */}
                <div className="flex items-center justify-center w-6 h-6 rounded-md bg-primary/10 text-primary text-[10px] font-bold shrink-0 mt-0.5">
                  {index + 1}
                </div>

                {/* Fields */}
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2">
                  {/* Product select */}
                  <div className="sm:col-span-5 space-y-0.5">
                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Producto</label>
                    <Select value={item.productId} onValueChange={(v: string) => onUpdateItem(item.id, 'productId', v)}>
                      <SelectTrigger className={`h-8 text-xs ${errors[`item-${index}-product`] ? 'border-destructive' : ''}`}>
                        <SelectValue placeholder="Seleccionar..." />
                      </SelectTrigger>
                      <SelectContent>
                        {products.length === 0 ? (
                          <SelectItem value="none" disabled>Cargando...</SelectItem>
                        ) : (
                          products.map(p => (
                            <SelectItem key={p.id} value={p.id}>
                              <span className="font-mono text-muted-foreground mr-1.5">{p.codigo}</span>
                              {p.nombre}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    {errors[`item-${index}-product`] && <p className="text-[9px] text-destructive">{errors[`item-${index}-product`]}</p>}
                  </div>

                  {/* Quantity */}
                  <div className="sm:col-span-2 space-y-0.5">
                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Cantidad</label>
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={e => onUpdateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                      className={`h-8 text-xs text-center ${errors[`item-${index}-quantity`] ? 'border-destructive' : ''}`}
                    />
                    {errors[`item-${index}-quantity`] && <p className="text-[9px] text-destructive">{errors[`item-${index}-quantity`]}</p>}
                  </div>

                  {/* Unit price */}
                  <div className="sm:col-span-2 space-y-0.5">
                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Precio</label>
                    <Input
                      type="number"
                      min="0"
                      value={item.unitPrice}
                      onChange={e => onUpdateItem(item.id, 'unitPrice', parseInt(e.target.value) || 0)}
                      className={`h-8 text-xs text-center ${errors[`item-${index}-price`] ? 'border-destructive' : ''}`}
                    />
                    {errors[`item-${index}-price`] && <p className="text-[9px] text-destructive">{errors[`item-${index}-price`]}</p>}
                  </div>

                  {/* Subtotal */}
                  <div className="sm:col-span-2 space-y-0.5">
                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Subtotal</label>
                    <div className="h-8 px-2 rounded-lg border border-border/40 bg-background/50 flex items-center justify-end text-xs font-mono font-semibold text-foreground">
                      {formatCurrency(item.subtotal)}
                    </div>
                  </div>

                  {/* Delete */}
                  <div className="sm:col-span-1 flex items-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive opacity-60 group-hover:opacity-100 transition-all"
                      onClick={() => onRemoveItem(item.id)}
                      disabled={items.length === 1}
                    >
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Add button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAddItem}
          className="h-8 gap-1.5 text-xs font-medium border-dashed border-border/60 hover:border-primary/40 hover:bg-primary/5 transition-all"
        >
          <Plus size={13} /> Agregar producto
        </Button>

        {errors.items && <p className="text-xs text-destructive">{errors.items}</p>}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Tag, MapPin, DollarSign, Hash, ShoppingCart, Truck, Store, FileText, X } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { formatCurrency } from '@/utils/currency';
import type { StockItem } from '@/types/stock.types';

interface Props {
  open: boolean;
  onClose: () => void;
  item: StockItem | null;
}

function stockStatus(item: StockItem) {
  if (item.por_encargo) return { variant: 'info' as const, label: 'Por encargo' };
  if (item.stock_actual === 0) return { variant: 'destructive' as const, label: 'Agotado' };
  if (item.stock_actual <= item.stock_minimo) return { variant: 'warning' as const, label: 'Bajo stock' };
  return { variant: 'success' as const, label: 'En stock' };
}

const canalLabels: Record<string, string> = {
  mercadolibre: 'Mercado Libre',
  web: 'Página web',
};

const encargoLabels: Record<string, string> = {
  buscar_en_tienda: 'Ir a buscar a la tienda del proveedor',
  proveedor_trae: 'El proveedor lo trae',
};

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: {
    opacity: 1, scale: 1, y: 0,
    transition: { type: 'spring', stiffness: 400, damping: 25, mass: 0.8 },
  },
  exit: {
    opacity: 0, scale: 0.95, y: 10,
    transition: { duration: 0.15, ease: 'easeIn' },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.15 },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};

export function StockDetailModal({ open, onClose, item }: Props) {
  if (!item) return null;

  const status = stockStatus(item);
  const profit = item.precio_venta - item.costo_unitario;
  const profitPct = item.costo_unitario > 0 ? ((profit / item.costo_unitario) * 100).toFixed(1) : '0';

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
          />
          <motion.div
            className="relative w-full sm:max-w-lg max-h-[88vh] overflow-y-auto bg-card border border-border rounded-2xl shadow-2xl scrollbar-thin"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-background/80 backdrop-blur-sm border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-150"
            >
              <X size={16} />
            </button>

            {/* Hero image */}
            {item.imagen_url ? (
              <div className="relative h-48 overflow-hidden rounded-t-2xl">
                <img src={item.imagen_url} alt={item.nombre} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-xl font-bold text-white drop-shadow-lg truncate">{item.nombre}</h3>
                  <p className="text-sm text-white/80 font-mono drop-shadow">{item.codigo}</p>
                </div>
              </div>
            ) : (
              <div className="relative h-32 bg-gradient-to-br from-muted/80 to-muted rounded-t-2xl flex items-center justify-center">
                <Package size={48} className="text-muted-foreground/40" />
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-xl font-bold text-foreground truncate">{item.nombre}</h3>
                  <p className="text-sm text-muted-foreground font-mono">{item.codigo}</p>
                </div>
              </div>
            )}

            <motion.div className="p-5 pb-8 space-y-4" variants={staggerContainer} initial="hidden" animate="visible">
              {/* Status badges */}
              <motion.div className="flex items-center gap-2 -mt-1" variants={staggerItem}>
                <Badge variant={status.variant} size="sm" className="font-medium">{status.label}</Badge>
                <Badge variant="outline" size="sm">{item.categoria}</Badge>
              </motion.div>

              {/* Info grid */}
              {(item.marca || item.modelo || item.ubicacion_almacen || item.codigo_barras) && (
                <motion.div className="grid grid-cols-2 gap-2" variants={staggerItem}>
                  {item.marca && (
                    <InfoCard icon={Tag} label="Marca" value={item.marca} />
                  )}
                  {item.modelo && (
                    <InfoCard icon={Tag} label="Modelo" value={item.modelo} />
                  )}
                  {item.ubicacion_almacen && (
                    <InfoCard icon={MapPin} label="Ubicación" value={item.ubicacion_almacen} />
                  )}
                  {item.codigo_barras && (
                    <InfoCard icon={Hash} label="Cód. barras" value={item.codigo_barras} mono />
                  )}
                </motion.div>
              )}

              {/* Prices */}
              <motion.div className="rounded-xl border border-border p-4 space-y-3 bg-muted/20" variants={staggerItem}>
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <DollarSign size={14} className="text-primary" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Precios</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-background/60 p-2.5 border border-border/50">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Costo</p>
                    <p className="text-sm font-bold tabular-nums">{formatCurrency(item.costo_unitario)}</p>
                  </div>
                  <div className="rounded-lg bg-primary/5 p-2.5 border border-primary/10">
                    <p className="text-[10px] text-primary/70 uppercase tracking-wider">Precio venta</p>
                    <p className="text-sm font-bold text-primary tabular-nums">{formatCurrency(item.precio_venta)}</p>
                  </div>
                  {item.precio_mayorista && item.precio_mayorista > 0 && (
                    <div className="rounded-lg bg-secondary/5 p-2.5 border border-secondary/10">
                      <p className="text-[10px] text-secondary/70 uppercase tracking-wider">Mayorista</p>
                      <p className="text-sm font-bold text-secondary tabular-nums">{formatCurrency(item.precio_mayorista)}</p>
                    </div>
                  )}
                  <div className={`rounded-lg p-2.5 border ${profit >= 0 ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800' : 'bg-destructive/5 border-destructive/10'}`}>
                    <p className={`text-[10px] uppercase tracking-wider ${profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'}`}>Ganancia</p>
                    <p className={`text-sm font-bold tabular-nums ${profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'}`}>
                      {formatCurrency(profit)} <span className="text-[10px] font-medium opacity-70">({profitPct}%)</span>
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Stock */}
              {!item.por_encargo && (
                <motion.div className="rounded-xl border border-border p-4 space-y-3 bg-muted/20" variants={staggerItem}>
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-muted">
                      <Package size={14} className="text-muted-foreground" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Inventario</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-lg bg-background/60 p-2.5 border border-border/50 text-center">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Actual</p>
                      <p className={`text-xl font-bold tabular-nums ${item.stock_actual === 0 ? 'text-destructive' : item.stock_actual <= item.stock_minimo ? 'text-amber-600' : 'text-foreground'}`}>
                        {item.stock_actual}
                      </p>
                    </div>
                    <div className="rounded-lg bg-background/60 p-2.5 border border-border/50 text-center">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Mínimo</p>
                      <p className="text-xl font-bold tabular-nums">{item.stock_minimo}</p>
                    </div>
                    {item.stock_maximo && (
                      <div className="rounded-lg bg-background/60 p-2.5 border border-border/50 text-center">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Máximo</p>
                        <p className="text-xl font-bold tabular-nums">{item.stock_maximo}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Por encargo */}
              {item.por_encargo && (
                <motion.div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2" variants={staggerItem}>
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-primary/10">
                      <ShoppingCart size={14} className="text-primary" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-primary">Producto por encargo</span>
                  </div>
                  {item.encargo_busqueda && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground pl-1">
                      <Truck size={14} />
                      <span>{encargoLabels[item.encargo_busqueda] || item.encargo_busqueda}</span>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Canales de venta */}
              {item.canal_venta && item.canal_venta.length > 0 && (
                <motion.div className="rounded-xl border border-border p-4 space-y-2 bg-muted/20" variants={staggerItem}>
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-muted">
                      <Store size={14} className="text-muted-foreground" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Canales de venta</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.canal_venta.map(c => (
                      <Badge key={c} variant="secondary" size="sm">{canalLabels[c] || c}</Badge>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Notas / Descripción */}
              {(item.notas || item.descripcion) && (
                <motion.div className="space-y-2" variants={staggerItem}>
                  {item.notas && (
                    <div className="rounded-xl border border-border p-4 space-y-2 bg-muted/20">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-muted">
                          <FileText size={14} className="text-muted-foreground" />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Notas</span>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.notas}</p>
                    </div>
                  )}
                  {item.descripcion && (
                    <div className="rounded-xl border border-border p-4 space-y-2 bg-muted/20">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-muted">
                          <FileText size={14} className="text-muted-foreground" />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Descripción</span>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.descripcion}</p>
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function InfoCard({ icon: Icon, label, value, mono }: { icon: React.ElementType; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-muted/30 border border-border/50">
      <Icon size={13} className="text-muted-foreground shrink-0" />
      <div className="min-w-0">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className={`text-sm font-medium truncate ${mono ? 'font-mono' : ''}`}>{value}</p>
      </div>
    </div>
  );
}

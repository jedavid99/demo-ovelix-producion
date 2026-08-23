import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wrench, Package, Plus, Upload, Download, Loader2, RefreshCw, Pencil, Eye, Trash2, PlusCircle } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Card, CardContent } from '@/shared/components/ui/card';
import { EmptyState } from '@/shared/components/async/EmptyState';
import { toast } from '@/shared/components/ui/use-toast';
import { useRepuestos } from '../hooks/useRepuestos';
import { repuestosService } from '@/services/repuestosService';
import { formatCurrency } from '@/utils/currency';
import { CATEGORIAS_DISPOSITIVO, CAT_DISPOSITIVO_MAP } from '../constants/repuestos.constants';
import type { RepuestoItem } from '@/services/repuestosService';

function DeviceIcon({ dispositivo, size = 16 }: { dispositivo: string; size?: number }) {
  const cat = CAT_DISPOSITIVO_MAP[dispositivo];
  const Icon = cat?.icon || Wrench;
  return <Icon size={size} className={cat?.color || 'text-primary'} />;
}

function DeviceBadge({ dispositivo }: { dispositivo: string }) {
  const cat = CAT_DISPOSITIVO_MAP[dispositivo];
  if (!cat) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-muted text-muted-foreground ring-1 ring-border">
        {dispositivo || '—'}
      </span>
    );
  }
  const Icon = cat.icon;
  return (
    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ring-1 ${cat.bgColor} ${cat.color} ring-current/20`}>
      <Icon size={12} />
      <span className="hidden md:inline">{cat.label.split('/')[0].trim()}</span>
    </div>
  );
}

export default function RepuestosPage() {
  const navigate = useNavigate();
  const {
    searchTerm, setSearchTerm,
    activeCategory, setActiveCategory,
    activeStatus, setActiveStatus,
    loading, filteredItems, totalItems, kpiData,
    getStatusBadge, handleDeleteRepuesto, clearFilters, fetchItems,
  } = useRepuestos();

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteName, setDeleteName] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [detailItem, setDetailItem] = useState<RepuestoItem | null>(null);
  const [stockAdjustItem, setStockAdjustItem] = useState<RepuestoItem | null>(null);
  const [adjustQty, setAdjustQty] = useState('');
  const [isAdjusting, setIsAdjusting] = useState(false);

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    await handleDeleteRepuesto(deleteId, deleteName);
    setDeleteId(null);
    setIsDeleting(false);
  };

  const handleStockAdjust = async () => {
    if (!stockAdjustItem || !adjustQty) return;
    const qty = parseInt(adjustQty);
    if (isNaN(qty) || qty <= 0) {
      toast({ title: 'Cantidad inválida', description: 'Ingresá un número mayor a 0.', variant: 'destructive' });
      return;
    }
    setIsAdjusting(true);
    try {
      await repuestosService.update(stockAdjustItem.id, {
        stock_actual: stockAdjustItem.stock_actual + qty,
      });
      toast({ title: 'Stock actualizado', description: `Se agregaron ${qty} unidades de "${stockAdjustItem.nombre}".` });
      setStockAdjustItem(null);
      setAdjustQty('');
      fetchItems();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Error al actualizar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    } finally {
      setIsAdjusting(false);
    }
  };

  const hasFilters = activeCategory !== 'all' || activeStatus !== 'all' || searchTerm;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10">
            <Wrench size={22} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Repuestos</h1>
            <p className="text-sm text-muted-foreground">Inventario de piezas para reparación.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={fetchItems} className="h-9 gap-1.5 text-xs font-medium border-border/60">
            <RefreshCw size={14} /> Recargar
          </Button>
          <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs font-medium border-border/60">
            <Upload size={14} /> Importar
          </Button>
          <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs font-medium border-border/60">
            <Download size={14} /> Exportar
          </Button>
          <Button size="sm" className="h-9 gap-1.5 text-xs font-medium" onClick={() => navigate('/stock/repuestos/add')}>
            <Plus size={14} /> Agregar
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {kpiData.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <Card className="border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">{kpi.label}</p>
                      <p className="text-2xl font-bold mt-1.5 tabular-nums">{kpi.value}</p>
                    </div>
                    <div className={`p-2 rounded-xl bg-muted/50 shrink-0`}>
                      <Icon size={18} className={kpi.color} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <input
            placeholder="Buscar por nombre o código..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-border/60 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
          <Package size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 bg-muted/40 rounded-lg p-0.5 border border-border/30">
            <Badge variant={activeCategory === 'all' ? 'default' : 'outline'} className="cursor-pointer hover:bg-primary/15 transition-all duration-150 text-[11px] font-medium px-2.5" onClick={() => setActiveCategory('all')}>Todos</Badge>
            {CATEGORIAS_DISPOSITIVO.map(cat => {
              const Icon = cat.icon;
              return (
                <Badge
                  key={cat.id}
                  variant={activeCategory === cat.id ? 'default' : 'outline'}
                  className={`cursor-pointer hover:bg-primary/15 transition-all duration-150 text-[11px] font-medium px-2.5 gap-1 ${activeCategory === cat.id ? cat.color : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  <Icon size={12} />
                  <span className="hidden lg:inline">{cat.label.split('/')[0].trim()}</span>
                </Badge>
              );
            })}
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground" onClick={clearFilters}>
              Limpiar
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="space-y-0">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-4 px-4 py-3 animate-pulse border-b border-border/50 last:border-0">
                <div className="h-10 w-10 rounded-lg bg-muted" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-28 rounded bg-muted" />
                  <div className="h-2.5 w-16 rounded bg-muted/60" />
                </div>
                <div className="h-5 w-16 rounded-full bg-muted" />
                <div className="h-4 w-8 rounded bg-muted" />
                <div className="h-5 w-20 rounded-full bg-muted" />
              </div>
            ))}
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No hay repuestos"
          description={totalItems === 0
            ? 'Tu inventario de repuestos está vacío. Agregá tu primer repuesto.'
            : 'No se encontraron repuestos con los filtros actuales.'}
          actionLabel={totalItems === 0 ? 'Agregar repuesto' : undefined}
          onAction={totalItems === 0 ? () => navigate('/stock/repuestos/add') : undefined}
        />
      ) : (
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
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Repuesto</th>
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Dispositivo</th>
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Cantidad</th>
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Precio</th>
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Estado</th>
                  <th className="px-4 py-3 text-right text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredItems.map((item, idx) => {
                  const status = getStatusBadge(item);
                  return (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03, duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                      className="group hover:bg-muted/40 transition-colors duration-150"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {item.imagen_url ? (
                            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border">
                              <img src={item.imagen_url} alt={item.nombre} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            </div>
                          ) : (
                            <div className={`h-10 w-10 rounded-lg ${CAT_DISPOSITIVO_MAP[item.categoria_dispositivo || '']?.bgColor || 'bg-primary/10'} flex items-center justify-center shrink-0`}>
                              <DeviceIcon dispositivo={item.categoria_dispositivo || ''} />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground truncate group-hover:text-primary transition-colors duration-150">{item.nombre}</p>
                            <p className="text-[11px] text-muted-foreground font-mono tracking-tight">{item.codigo}</p>
                            {item.modelo && (
                              <p className="text-[10px] text-muted-foreground/60 mt-0.5">{item.modelo}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <DeviceBadge dispositivo={item.categoria_dispositivo || ''} />
                      </td>
                      <td className="px-4 py-3 font-medium">
                        <span className={`tabular-nums ${item.stock_actual === 0 ? 'text-destructive font-bold' : item.stock_actual <= item.stock_minimo ? 'text-amber-600 font-semibold' : 'text-foreground'}`}>
                          {item.stock_actual}
                        </span>
                        {item.stock_minimo > 0 && (
                          <span className="text-[10px] text-muted-foreground/60 ml-1">/ {item.stock_minimo}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-foreground tabular-nums">{formatCurrency(item.precio_venta)}</td>
                      <td className="px-4 py-3">
                        <Badge variant={status.variant} size="sm" className="font-medium">{status.label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                            title="Ver detalles"
                            onClick={() => setDetailItem(item)}
                          >
                            <Eye size={13} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[11px] text-muted-foreground hover:text-emerald-600"
                            title="Recargar stock"
                            onClick={() => { setStockAdjustItem(item); setAdjustQty(''); }}
                          >
                            <PlusCircle size={13} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[11px] text-muted-foreground hover:text-primary"
                            title="Editar"
                            onClick={() => navigate(`/stock/repuestos/${item.id}/edit`)}
                          >
                            <Pencil size={13} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[11px] text-muted-foreground hover:text-destructive"
                            title="Eliminar"
                            onClick={() => { setDeleteId(item.id); setDeleteName(item.nombre); }}
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Delete Confirmation */}
      {deleteId && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border rounded-xl shadow-xl p-6 max-w-sm w-full mx-4"
          >
            <h3 className="text-lg font-bold text-foreground mb-2">Eliminar repuesto</h3>
            <p className="text-sm text-muted-foreground mb-4">
              ¿Seguro que querés eliminar <strong>{deleteName}</strong>? Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setDeleteId(null)} disabled={isDeleting}>
                Cancelar
              </Button>
              <Button variant="destructive" size="sm" onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? <Loader2 size={14} className="animate-spin" /> : 'Eliminar'}
              </Button>
            </div>
          </motion.div>
        </div>,
        document.body
      )}

      {/* Detail Modal */}
      {detailItem && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setDetailItem(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border rounded-xl shadow-xl p-6 max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-foreground">Detalle del repuesto</h3>
              <Button variant="ghost" size="sm" onClick={() => setDetailItem(null)}>✕</Button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Nombre:</span><span className="font-semibold">{detailItem.nombre}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Código:</span><span className="font-mono">{detailItem.codigo}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Dispositivo:</span><span className="font-semibold">{detailItem.categoria_dispositivo || '—'}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Subcategoría:</span><span className="font-semibold">{detailItem.subcategoria_tecnica || '—'}</span></div>
              {detailItem.marca && <div className="flex justify-between"><span className="text-muted-foreground">Marca:</span><span className="font-semibold">{detailItem.marca}</span></div>}
              {detailItem.descripcion && <div className="flex justify-between"><span className="text-muted-foreground">Descripción:</span><span className="text-right max-w-[60%]">{detailItem.descripcion}</span></div>}
              <hr className="border-border" />
              <div className="flex justify-between"><span className="text-muted-foreground">Stock actual:</span><span className="font-bold">{detailItem.stock_actual}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Stock mínimo:</span><span className="font-semibold">{detailItem.stock_minimo}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Costo:</span><span className="font-semibold">{formatCurrency(detailItem.costo_unitario)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Precio venta:</span><span className="font-bold text-primary">{formatCurrency(detailItem.precio_venta)}</span></div>
              {detailItem.precio_mayorista != null && detailItem.precio_mayorista > 0 && (
                <div className="flex justify-between"><span className="text-muted-foreground">Precio mayorista:</span><span className="font-bold text-secondary">{formatCurrency(detailItem.precio_mayorista)}</span></div>
              )}
              {detailItem.ubicacion_almacen && <div className="flex justify-between"><span className="text-muted-foreground">Ubicación:</span><span className="font-semibold">{detailItem.ubicacion_almacen}</span></div>}
              {detailItem.proveedor && <div className="flex justify-between"><span className="text-muted-foreground">Proveedor:</span><span className="font-semibold">{detailItem.proveedor.nombre}</span></div>}
              {detailItem.modelo && <div className="flex justify-between"><span className="text-muted-foreground">Compatibilidad:</span><span className="text-right max-w-[60%]">{detailItem.modelo}</span></div>}
            </div>
          </motion.div>
        </div>,
        document.body
      )}

      {/* Stock Adjustment Modal */}
      {stockAdjustItem && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setStockAdjustItem(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border rounded-xl shadow-xl p-6 max-w-sm w-full mx-4"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-foreground mb-1">Recargar stock</h3>
            <p className="text-sm text-muted-foreground mb-4">
              <strong>{stockAdjustItem.nombre}</strong> — stock actual: {stockAdjustItem.stock_actual}
            </p>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Cantidad a agregar</Label>
                <Input
                  type="number"
                  min="1"
                  value={adjustQty}
                  onChange={e => setAdjustQty(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleStockAdjust(); } }}
                  placeholder="Ej. 10"
                  className="h-9 text-sm"
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setStockAdjustItem(null)} disabled={isAdjusting}>
                  Cancelar
                </Button>
                <Button size="sm" onClick={handleStockAdjust} disabled={isAdjusting} className="bg-emerald-600 hover:bg-emerald-700">
                  {isAdjusting ? <Loader2 size={14} className="animate-spin" /> : 'Agregar'}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>,
        document.body
      )}
    </motion.div>
  );
}

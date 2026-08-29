import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Search, Package } from 'lucide-react';
import { toast } from '@/shared/components/ui/use-toast';
import { stockService } from '@/services/stockService';
import type { RepairPart } from './RepairEdit.types';
import { inputClass, selectClass, labelClass } from './editStyles';

interface EditPartsFormProps {
  repuestos: RepairPart[];
  nuevoRepuesto: { nombre: string; cantidad: number; costo_unitario: number };
  setNuevoRepuesto: (repuesto: { nombre: string; cantidad: number; costo_unitario: number }) => void;
  agregarRepuesto: () => void;
  eliminarRepuesto: (id: string) => void;
}

export const EditPartsForm: React.FC<EditPartsFormProps> = ({
  repuestos,
  nuevoRepuesto,
  setNuevoRepuesto,
  agregarRepuesto,
  eliminarRepuesto,
}) => {
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [stockItems, setStockItems] = useState<any[]>([]);
  const [stockSearch, setStockSearch] = useState('');
  const [loadingStock, setLoadingStock] = useState(false);

  const loadStockItems = async () => {
    try {
      setLoadingStock(true);
      const response = await stockService.list({ limit: 100 }) as any;
      const items = response?.data?.data?.data || response?.data?.data || response?.data || [];
      setStockItems(Array.isArray(items) ? items : []);
    } catch (error) {
      toast({ title: 'Error', description: 'Error al cargar los datos. Intentalo de nuevo.', variant: 'destructive' });
      if (process.env.NODE_ENV === 'development') console.error('Error al cargar stock:', error);
    } finally {
      setLoadingStock(false);
    }
  };

  useEffect(() => {
    if (stockModalOpen) {
      loadStockItems();
    }
  }, [stockModalOpen]);

  const filteredStockItems = stockItems.filter(item =>
    item.nombre?.toLowerCase().includes(stockSearch.toLowerCase()) ||
    item.codigo?.toLowerCase().includes(stockSearch.toLowerCase())
  );

  const addFromStock = (stockItem: any) => {
    setNuevoRepuesto({
      nombre: stockItem.nombre,
      cantidad: 1,
      costo_unitario: stockItem.costo_unitario || 0,
    });
    setStockModalOpen(false);
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount);

  return (
    <div className="space-y-4">
      {/* Lista de repuestos agregados */}
      {repuestos.length > 0 && (
        <div className="space-y-2">
          {repuestos.map((repuesto) => (
            <div
              key={repuesto.id}
              className="flex items-center justify-between p-3 border-2 border-border rounded-xl bg-muted/30"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Package className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{repuesto.nombre}</p>
                  <p className="text-xs text-muted-foreground">
                    {repuesto.cantidad} x {formatCurrency(repuesto.costo_unitario)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-bold text-sm font-mono">
                  {formatCurrency(repuesto.cantidad * repuesto.costo_unitario)}
                </span>
                <button
                  type="button"
                  onClick={() => eliminarRepuesto(repuesto.id)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-border text-muted-foreground transition-colors hover:border-destructive hover:bg-destructive/5 hover:text-destructive"
                  aria-label="Eliminar repuesto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Botón buscar en inventario */}
      <button
        type="button"
        onClick={() => setStockModalOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary"
      >
        <Search className="h-4 w-4" />
        Buscar en Inventario
      </button>

      {/* Formulario manual */}
      <div className="rounded-xl border-2 border-border p-4">
        <p className="text-xs font-semibold text-foreground mb-3">Agregar Repuesto Manual</p>
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_6rem_8rem] gap-3">
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Nombre</label>
            <input
              type="text"
              placeholder="Nombre del repuesto"
              value={nuevoRepuesto.nombre}
              onChange={(e) => setNuevoRepuesto({ ...nuevoRepuesto, nombre: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Cantidad</label>
            <input
              type="number"
              placeholder="1"
              value={nuevoRepuesto.cantidad}
              onChange={(e) => setNuevoRepuesto({ ...nuevoRepuesto, cantidad: parseInt(e.target.value) || 1 })}
              min={1}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Costo Unit.</label>
            <input
              type="number"
              placeholder="0.00"
              value={nuevoRepuesto.costo_unitario || ''}
              onChange={(e) => setNuevoRepuesto({ ...nuevoRepuesto, costo_unitario: parseFloat(e.target.value) || 0 })}
              min={0}
              step={0.01}
              className={`${inputClass} font-mono`}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={agregarRepuesto}
          className="mt-3 flex items-center gap-2 rounded-xl border-2 border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <Plus className="h-4 w-4" />
          Agregar Repuesto
        </button>
      </div>

      {/* Modal de stock */}
      {stockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-2xl rounded-xl border bg-card shadow-xl">
            <div className="flex items-center justify-between border-b p-4">
              <h3 className="font-semibold text-foreground">Buscar Repuestos en Inventario</h3>
              <button
                type="button"
                onClick={() => setStockModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
              >
                ✕
              </button>
            </div>
            <div className="p-4 space-y-4">
              <input
                type="text"
                placeholder="Buscar por nombre o código..."
                value={stockSearch}
                onChange={(e) => setStockSearch(e.target.value)}
                className={inputClass}
              />
              <div className="max-h-[400px] overflow-y-auto space-y-2">
                {loadingStock ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">Cargando inventario...</div>
                ) : filteredStockItems.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    {stockSearch ? 'No se encontraron repuestos' : 'No hay repuestos en el inventario'}
                  </div>
                ) : (
                  filteredStockItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => addFromStock(item)}
                      className="flex w-full items-center justify-between rounded-xl border-2 border-border p-3 text-left transition-colors hover:border-primary hover:bg-primary/5"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{item.nombre}</p>
                        <p className="text-xs text-muted-foreground">
                          Código: {item.codigo} · Stock: {item.stock_actual}
                        </p>
                      </div>
                      <div className="text-right shrink-0 ml-3">
                        <p className="font-bold text-sm font-mono">{formatCurrency(item.costo_unitario || 0)}</p>
                        <p className="text-xs text-muted-foreground">Venta: {formatCurrency(item.precio_venta || 0)}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

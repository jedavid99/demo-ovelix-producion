import { useNavigate } from 'react-router-dom'
import { Smartphone, AlertTriangle, Eye, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatCurrency } from '@/utils/currency'
import type { StockItem } from '@/types/stock.types'

interface InventoryTableProps {
  items: StockItem[]
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  onView: (item: StockItem) => void
  onDelete: (item: StockItem) => void
}

function getStockBadge(stock: number) {
  if (stock <= 0) return { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', label: 'Sin stock' }
  if (stock <= 3) return { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-400', label: `${stock} uds` }
  return { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-400', label: `${stock} uds` }
}

function getEstadoBadge(estado: string) {
  if (estado === 'activo') return { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-400', label: 'Activo' }
  return { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-600 dark:text-slate-400', label: 'Inactivo' }
}

export function InventoryTable({ items, loading, error, onRetry, onView, onDelete }: InventoryTableProps) {
  const navigate = useNavigate()

  if (loading && items.length === 0) {
    return (
      <div className="flex-1 p-3 space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full rounded" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 py-12 text-center px-4">
        <AlertTriangle size={32} className="text-destructive" />
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-1">Error al cargar inventario</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">{error}</p>
        </div>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry} className="h-7 text-xs">
            Reintentar
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="flex-1 min-h-0 overflow-auto">
      <table className="w-full min-w-[800px] text-left">
        <thead className="sticky top-0 bg-card/80 backdrop-blur-sm z-10">
          <tr className="border-b border-border/60">
            <th className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Producto</th>
            <th className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Código</th>
            <th className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Modelo</th>
            <th className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground text-right">Precio</th>
            <th className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground text-center">Stock</th>
            <th className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Estado</th>
            <th className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {items.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-3 py-12 text-center">
                <Smartphone size={36} className="mx-auto text-muted-foreground/30 mb-2" />
                <p className="text-sm font-medium text-foreground">No hay iPhones registrados</p>
                <p className="text-xs text-muted-foreground">Agrega productos con marca "Apple" o modelo que contenga "iPhone"</p>
              </td>
            </tr>
          ) : (
            items.map(item => {
              const stock = getStockBadge(item.stock_actual)
              const estado = getEstadoBadge(item.estado)
              return (
                <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded bg-gradient-to-br from-blue-500/10 to-blue-600/5 flex items-center justify-center shrink-0 overflow-hidden">
                        {item.imagen_url ? (
                          <img src={item.imagen_url.split(',')[0]} alt="" className="w-8 h-8 rounded object-cover" />
                        ) : (
                          <Smartphone size={14} className="text-blue-500/60" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-foreground truncate max-w-[180px]">{item.nombre}</p>
                        {item.descripcion && (
                          <p className="text-[10px] text-muted-foreground truncate max-w-[180px]">{item.descripcion}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <span className="text-xs font-mono text-muted-foreground">{item.codigo}</span>
                  </td>
                  <td className="px-3 py-2">
                    <span className="text-xs text-foreground">{item.modelo || '—'}</span>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <span className="text-xs font-medium text-foreground">{formatCurrency(Number(item.precio_venta))}</span>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${stock.bg} ${stock.text}`}>
                      {stock.label}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${estado.bg} ${estado.text}`}>
                      {estado.label}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => onView(item)} className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title="Ver detalle">
                        <Eye size={14} />
                      </button>
                      <button onClick={() => navigate(`/stock/iphone/${item.id}/edit`)} className="p-1.5 rounded text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors" title="Editar">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => onDelete(item)} className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-colors" title="Eliminar">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
      {items.length > 0 && (
        <div className="px-3 py-2 border-t border-border/60 text-[10px] text-muted-foreground">
          {items.length} iPhone{items.length !== 1 ? 's' : ''} encontrado{items.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  )
}

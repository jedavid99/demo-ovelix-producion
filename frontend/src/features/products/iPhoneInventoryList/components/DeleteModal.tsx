import { AlertTriangle, X } from 'lucide-react'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import type { StockItem } from '@/types/stock.types'

interface DeleteModalProps {
  item: StockItem | null
  open: boolean
  onClose: () => void
  onConfirm: () => void
  loading?: boolean
}

export function DeleteModal({ item, open, onClose, onConfirm, loading }: DeleteModalProps) {
  if (!item) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm p-0 gap-0 overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
              <AlertTriangle size={16} className="text-destructive" />
            </div>
            <h3 className="text-sm font-bold text-foreground">Eliminar iPhone</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
            <X size={16} className="text-muted-foreground" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-3">
          <p className="text-xs text-muted-foreground">
            ¿Estás seguro que deseas eliminar este producto del inventario?
          </p>
          <div className="p-3 rounded-lg bg-muted/50 border border-border/60">
            <p className="text-xs font-semibold text-foreground">{item.nombre}</p>
            <p className="text-[10px] text-muted-foreground font-mono">{item.codigo}</p>
          </div>
          <p className="text-[10px] text-destructive font-medium">Esta acción no se puede deshacer.</p>
        </div>

        <div className="px-5 py-3 border-t border-border/60 flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose} disabled={loading} className="h-8 text-xs">
            Cancelar
          </Button>
          <Button variant="destructive" size="sm" onClick={onConfirm} disabled={loading} className="h-8 text-xs">
            {loading ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

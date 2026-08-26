import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import { Badge } from '@/shared/components/ui/badge'
import { Power, PowerOff, AlertTriangle, ArrowRight } from 'lucide-react'

interface DeactivateClientDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: any
  onConfirm: () => Promise<void>
  loading?: boolean
  action: 'activate' | 'deactivate'
}

export default function DeactivateClientDialog({ open, onOpenChange, client, onConfirm, loading, action }: DeactivateClientDialogProps) {
  const isActivating = action === 'activate'
  const isActive = client?.estado === 'activo'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <div className={`h-1 w-full ${isActivating ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-gradient-to-r from-amber-500 to-orange-500'}`} />
        <DialogHeader className="px-6 pt-4 pr-10">
          <DialogTitle className="flex items-center gap-2.5 text-[15px] font-bold tracking-tight">
            <span className={`h-7 w-7 rounded-lg flex items-center justify-center ${isActivating ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
              {isActivating ? <Power className="h-3.5 w-3.5" /> : <PowerOff className="h-3.5 w-3.5" />}
            </span>
            {isActivating ? 'Reactivar cliente' : 'Archivar cliente'}
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-1">
            {isActivating ? 'Volverá a estar disponible para reparaciones y ventas' : 'Se archiva — no podrá usarse hasta reactivarlo'}
          </p>
        </DialogHeader>

        <div className="px-6 py-4 space-y-4">
          {/* Transition preview */}
          <div className="rounded-xl border bg-muted/20 p-3 flex items-center gap-2">
            <div className="flex-1 rounded-lg bg-card border px-3 py-2 flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className="text-sm font-medium">{isActive ? 'Activo' : 'Archivado'}</span>
              <span className="ml-auto text-[11px] text-muted-foreground">Actual</span>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground/50 shrink-0" />
            <div className={`flex-1 rounded-lg border px-3 py-2 flex items-center gap-2 ${isActivating ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20' : 'bg-amber-50 border-amber-200 dark:bg-amber-950/20'}`}>
              <span className={`h-2 w-2 rounded-full ${isActivating ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className="text-sm font-medium">{isActivating ? 'Activo' : 'Archivado'}</span>
              <span className="ml-auto text-[11px] font-semibold" style={{ color: isActivating ? '#059669' : '#D97706' }}>Nuevo</span>
            </div>
          </div>

          {!isActivating && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 px-3 py-2.5 flex gap-2 text-xs text-amber-800 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>No podrá crear reparaciones ni ventas con esta ficha hasta reactivarla. El historial se conserva.</span>
            </div>
          )}

          <div className="rounded-xl border bg-card p-3 flex gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
              {(client?.nombre_completo || '?').trim().charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-none truncate">{client?.nombre_completo}</p>
              <p className="text-xs text-muted-foreground mt-1">{client?.dni ? `DNI ${client.dni}` : 'Sin DNI'} · {client?.telefono || 'Sin teléfono'}</p>
              <Badge variant={isActive ? 'success' : 'secondary'} className="mt-2 capitalize text-xs h-5">{client?.estado || 'activo'}</Badge>
            </div>
          </div>
        </div>

        <div className="px-6 py-3 border-t bg-muted/20 flex justify-end gap-2">
          <Button variant="outline" size="sm" className="h-8" onClick={() => onOpenChange(false)} disabled={loading}>Cancelar</Button>
          <Button size="sm" className={`h-8 min-w-[130px] ${isActivating ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-amber-600 hover:bg-amber-700'}`} onClick={async () => { await onConfirm(); onOpenChange(false); }} disabled={loading}>
            {loading ? (isActivating ? 'Reactivando…' : 'Archivando…') : isActivating ? 'Reactivar ficha' : 'Archivar ficha'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

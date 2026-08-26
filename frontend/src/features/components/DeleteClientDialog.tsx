import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { AlertTriangle, Trash2 } from 'lucide-react'

interface DeleteClientDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: any
  onConfirm: () => Promise<void>
  loading?: boolean
}

export default function DeleteClientDialog({ open, onOpenChange, client, onConfirm, loading }: DeleteClientDialogProps) {
  const [confirmText, setConfirmText] = useState('')
  const canDelete = confirmText.trim().toUpperCase() === 'ELIMINAR'

  const handleConfirm = async () => {
    if (!canDelete) return
    await onConfirm()
    onOpenChange(false)
    setConfirmText('')
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) setConfirmText(''); onOpenChange(v); }}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-red-600 to-orange-500" />
        <DialogHeader className="px-6 pt-4 pr-10">
          <DialogTitle className="flex items-center gap-2.5 text-[15px] font-bold tracking-tight text-destructive">
            <span className="h-7 w-7 rounded-lg bg-destructive/10 flex items-center justify-center"><Trash2 className="h-3.5 w-3.5" /></span>
            Eliminar ficha definitivamente
          </DialogTitle>
          <p className="text-xs text-muted-foreground">Esta acción no se puede deshacer — se conserva auditoría</p>
        </DialogHeader>

        <div className="px-6 py-4 space-y-4">
          <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 flex gap-2 text-xs text-destructive">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Vas a eliminar <strong>{client?.nombre_completo}</strong> (DNI {client?.dni || '—'}). Se bloqueará si tiene reparaciones asociadas.</span>
          </div>

          <div className="rounded-xl border bg-card p-3 flex gap-3">
            <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center font-bold text-sm shrink-0">
              {(client?.nombre_completo || '?').trim().charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-none truncate">{client?.nombre_completo}</p>
              <p className="text-xs text-muted-foreground mt-1">{client?.telefono || 'Sin teléfono'} · {client?.dni ? `DNI ${client.dni}` : 'Sin DNI'}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-delete" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Escribí <span className="font-mono text-destructive">ELIMINAR</span> para confirmar</Label>
            <Input id="confirm-delete" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="ELIMINAR" className="h-9 font-mono" autoComplete="off" />
          </div>
        </div>

        <div className="px-6 py-3 border-t bg-muted/20 flex justify-end gap-2">
          <Button variant="outline" size="sm" className="h-8" onClick={() => { setConfirmText(''); onOpenChange(false); }} disabled={loading}>Cancelar</Button>
          <Button variant="destructive" size="sm" className="h-8 min-w-[130px]" onClick={handleConfirm} disabled={loading || !canDelete}>
            {loading ? 'Eliminando…' : 'Eliminar definitivamente'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

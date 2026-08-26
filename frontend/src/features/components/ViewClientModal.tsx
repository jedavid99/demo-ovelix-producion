import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { User, Phone, MapPin, Hash, Calendar, Wrench, ShoppingBag, FileText, History, Loader2, Eye, ExternalLink } from 'lucide-react'
import { repairService } from '@/services/repairService'
import { clientService } from '@/services/clientService'
import { formatCurrency } from '@/features/repairs/constants/repairs.constants'

interface ViewClientModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: any
}

type Tab = 'resumen' | 'reparaciones' | 'compras'

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join('') || '?'
}

export default function ViewClientModal({ open, onOpenChange, client }: ViewClientModalProps) {
  const [tab, setTab] = useState<Tab>('resumen')
  const [repairs, setRepairs] = useState<any[]>([])
  const [compras, setCompras] = useState<any[]>([])
  const [loadingRepairs, setLoadingRepairs] = useState(false)
  const [loadingCompras, setLoadingCompras] = useState(false)

  useEffect(() => {
    if (!open || !client?.id) return
    setTab('resumen')
    // carga automática como la tabla — sin spinner bloqueante para datos básicos
    setLoadingRepairs(true)
    setLoadingCompras(true)
    repairService.getByClient(client.id).then((res: any) => {
      const data = res?.data ?? res
      const list = Array.isArray(data) ? data : data?.data ?? data?.repairs ?? []
      setRepairs(Array.isArray(list) ? list : [])
    }).catch(() => setRepairs([])).finally(() => setLoadingRepairs(false))

    clientService.getCompras(client.id).then((res: any) => {
      const data = res?.data ?? res
      const list = Array.isArray(data) ? data : data?.data ?? []
      setCompras(Array.isArray(list) ? list : [])
    }).catch(() => setCompras([])).finally(() => setLoadingCompras(false))
  }, [open, client?.id])

  if (!client) return null
  const isActive = client.estado === 'activo'
  const totalServicios = repairs.length + compras.length

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden p-0 gap-0 flex flex-col">
        <div className="h-1 w-full bg-gradient-to-r from-primary via-indigo-500 to-violet-500 shrink-0" />
        <DialogHeader className="px-6 pt-4 pb-3 pr-10 shrink-0">
          <DialogTitle className="flex items-center gap-2.5 text-[15px] font-bold tracking-tight">
            <span className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center"><User className="h-3.5 w-3.5 text-primary" /></span>
            Detalles del Cliente
          </DialogTitle>
          <p className="text-xs text-muted-foreground">Ficha completa y historial de servicios</p>
        </DialogHeader>

        {/* Header ficha — datos instantáneos de la tabla */}
        <div className="px-6 pb-3">
          <div className="rounded-xl border bg-muted/20 p-4 flex gap-4">
            <div className={`h-14 w-14 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 ${isActive ? 'bg-primary text-primary-foreground' : 'bg-amber-500 text-white'}`}>
              {initials(client.nombre_completo || '')}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold leading-none truncate">{client.nombre_completo || 'Sin nombre'}</h3>
                <Badge variant={isActive ? 'success' : 'secondary'} className="capitalize text-xs h-5">{client.estado || 'activo'}</Badge>
                {totalServicios > 0 && <span className="text-xs text-muted-foreground flex items-center gap-1"><History className="h-3 w-3" />{totalServicios} servicios</span>}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                <span className="flex items-center gap-1.5 text-muted-foreground"><Hash className="h-3 w-3" />{client.dni || '—'}</span>
                <span className="flex items-center gap-1.5 text-muted-foreground"><Phone className="h-3 w-3" />{client.telefono || '—'}</span>
                <span className="flex items-center gap-1.5 text-muted-foreground"><Calendar className="h-3 w-3" />{client.fecha_registro ? new Date(client.fecha_registro).toLocaleDateString('es-AR') : '—'}</span>
                <span className="flex items-center gap-1.5 text-muted-foreground"><MapPin className="h-3 w-3" />{client.direccion ? `${client.direccion}${client.ciudad ? `, ${client.ciudad}` : ''}` : '—'}</span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-3 flex gap-1 p-1 rounded-lg bg-muted w-fit">
            {([
              { id: 'resumen', label: 'Resumen', icon: Eye },
              { id: 'reparaciones', label: `Reparaciones ${repairs.length ? `· ${repairs.length}` : ''}`, icon: Wrench },
              { id: 'compras', label: `Compras ${compras.length ? `· ${compras.length}` : ''}`, icon: ShoppingBag },
            ] as const).map(t => (
              <button key={t.id} onClick={() => setTab(t.id as Tab)} className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${tab === t.id ? 'bg-background shadow-sm border' : 'text-muted-foreground hover:text-foreground'}`}>
                <t.icon className="h-3.5 w-3.5" />{t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-4">
          {tab === 'resumen' && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border bg-card p-3 text-center">
                  <Wrench className="h-5 w-5 mx-auto text-primary mb-1" />
                  <p className="text-lg font-bold leading-none">{loadingRepairs ? '—' : repairs.length}</p>
                  <p className="text-xs text-muted-foreground">Reparaciones</p>
                </div>
                <div className="rounded-xl border bg-card p-3 text-center">
                  <ShoppingBag className="h-5 w-5 mx-auto text-emerald-600 mb-1" />
                  <p className="text-lg font-bold leading-none">{loadingCompras ? '—' : compras.length}</p>
                  <p className="text-xs text-muted-foreground">Compras</p>
                </div>
                <div className="rounded-xl border bg-card p-3 text-center">
                  <FileText className="h-5 w-5 mx-auto text-amber-600 mb-1" />
                  <p className="text-lg font-bold leading-none">{totalServicios}</p>
                  <p className="text-xs text-muted-foreground">Total servicios</p>
                </div>
              </div>

              {client.notas && (
                <div className="rounded-xl border bg-muted/20 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Notas</p>
                  <p className="text-sm leading-relaxed">{client.notas}</p>
                </div>
              )}

              <div className="rounded-xl border bg-card p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Últimas reparaciones</p>
                {loadingRepairs ? <div className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Cargando…</div> : repairs.length === 0 ? <p className="text-sm text-muted-foreground">Sin reparaciones registradas</p> : (
                  <div className="space-y-2">
                    {repairs.slice(0, 3).map((r: any) => (
                      <div key={r.id} className="flex items-center justify-between rounded-lg border px-3 py-2 hover:bg-muted/30">
                        <div>
                          <p className="text-sm font-medium font-mono">{r.numero_reparacion || r.id.slice(0, 8)}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[220px]">{r.problema_reportado || r.dispositivo || '—'}</p>
                        </div>
                        <span className="text-xs text-muted-foreground">{r.estado}</span>
                      </div>
                    ))}
                    {repairs.length > 3 && <button onClick={() => setTab('reparaciones')} className="text-xs text-primary hover:underline flex items-center gap-1">Ver todas <ExternalLink className="h-3 w-3" /></button>}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'reparaciones' && (
            <div className="space-y-2">
              {loadingRepairs ? <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div> : repairs.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-xl">
                  <Wrench className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm font-medium">Sin reparaciones</p>
                  <p className="text-xs text-muted-foreground">Este cliente aún no tiene órdenes</p>
                </div>
              ) : repairs.map((r: any) => (
                <div key={r.id} className="rounded-xl border p-3 flex items-center justify-between hover:bg-muted/20">
                  <div>
                    <p className="text-sm font-mono font-medium">{r.numero_reparacion || r.id}</p>
                    <p className="text-xs text-muted-foreground">{[r.marca, r.modelo].filter(Boolean).join(' ') || r.dispositivo || '—'} · {r.problema_reportado?.slice(0, 60) || '—'}</p>
                    <p className="text-xs text-muted-foreground mt-1">{r.fecha_ingreso ? new Date(r.fecha_ingreso).toLocaleDateString('es-AR') : '—'} · {r.estado}</p>
                  </div>
                  <span className="text-xs font-medium">{r.total_reparacion ? formatCurrency(Number(r.total_reparacion)) : '—'}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'compras' && (
            <div className="space-y-2">
              {loadingCompras ? <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div> : compras.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-xl">
                  <ShoppingBag className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm font-medium">Sin compras</p>
                  <p className="text-xs text-muted-foreground">No hay ventas registradas para este cliente</p>
                </div>
              ) : compras.map((c: any, i: number) => (
                <div key={c.id || i} className="rounded-xl border p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{c.descripcion || c.producto || `Compra #${c.id?.slice(0, 6)}`}</p>
                    <p className="text-xs text-muted-foreground">{c.fecha ? new Date(c.fecha).toLocaleDateString('es-AR') : ''} · {c.cantidad ? `${c.cantidad}×` : ''} {c.monto ? formatCurrency(Number(c.monto)) : ''}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">{c.estado || '—'}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-3 border-t bg-muted/20 flex justify-end shrink-0">
          <Button variant="outline" size="sm" className="h-8" onClick={() => onOpenChange(false)}>Cerrar</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

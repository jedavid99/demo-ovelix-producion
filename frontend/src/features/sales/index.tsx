import React, { useMemo, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Calendar, CreditCard, ShoppingCart, TrendingUp, DollarSign, RotateCcw, Printer, Trash2, Eye, AlertTriangle, Loader2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Badge } from '@/shared/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/shared/components/ui/dialog'
import DataTable from '@/shared/components/data-table'
import { useSales } from '@/hooks/useSales'
import { saleService } from '@/services/saleService'
import { downloadSaleTicket } from '@/features/sales/utils/saleTicketPDF'
import { Sale } from '@/types/sale.types'
import { formatCurrency } from '@/utils/currency'
import { toast } from '@/shared/components/ui/use-toast'

const PAYMENT_LABELS: Record<string, string> = {
  efectivo: 'Efectivo',
  tarjeta: 'Tarjeta',
  transferencia: 'Transferencia',
  multiple: 'Múltiple',
}

const getStatusBadge = (estado: string) => {
  switch (estado) {
    case 'completada': return { variant: 'success' as const, label: 'Completada' }
    case 'anulada': return { variant: 'destructive' as const, label: 'Anulada' }
    default: return { variant: 'outline' as const, label: estado }
  }
}

const formatFecha = (fecha: string) => {
  const d = new Date(fecha)
  return isNaN(d.getTime()) ? fecha : d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const formatFechaHora = (fecha: string) => {
  const d = new Date(fecha)
  if (isNaN(d.getTime())) return fecha
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function Sales() {
  const [page, setPage] = useState(1)
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState('')
  const [metodoPago, setMetodoPago] = useState('')

  const [detailSale, setDetailSale] = useState<Sale | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [voidSale, setVoidSale] = useState<Sale | null>(null)
  const [voidLoading, setVoidLoading] = useState(false)

  const filters = useMemo(
    () => ({
      page,
      limit: 10,
      fecha_desde: fechaDesde || undefined,
      fecha_hasta: fechaHasta || undefined,
      metodo_pago: metodoPago || undefined,
    }),
    [page, fechaDesde, fechaHasta, metodoPago],
  )

  const { data, total, totalPages, loading, error, refetch } = useSales(filters)

  const clearFilters = () => {
    setFechaDesde('')
    setFechaHasta('')
    setMetodoPago('')
    setPage(1)
  }

  const hasFilters = fechaDesde !== '' || fechaHasta !== '' || metodoPago !== ''

  const ingresos = data.reduce((acc, s) => acc + (Number(s.total) || 0), 0)
  const promedio = data.length > 0 ? ingresos / data.length : 0

  const handlePrintTicket = useCallback((sale: Sale) => {
    downloadSaleTicket({
      saleId: sale.id,
      numeroComprobante: sale.numero_comprobante || undefined,
      clientName: sale.cliente?.nombre_completo,
      items: (sale.items || []).map(item => ({
        product: {
          id: item.producto_id,
          nombre: item.producto_nombre,
          codigo: '',
          categoria: '',
          tipo_producto: '',
          canal_venta: [],
          por_encargo: false,
          stock_actual: 0,
          stock_minimo: 0,
          costo_unitario: 0,
          precio_venta: Number(item.precio_unitario),
          estado: 'activo' as const,
          fecha_ingreso: '',
        },
        qty: item.cantidad,
        priceUsed: Number(item.precio_unitario),
      })),
      subtotal: Number(sale.total) / 1.21,
      iva: Number(sale.total) - Number(sale.total) / 1.21,
      ivaRate: 0.21,
      total: Number(sale.total),
      paymentMethod: sale.metodo_pago,
      date: new Date(sale.fecha),
    })
    toast({ title: 'Ticket descargado', description: 'El ticket se descargó correctamente.' })
  }, [])

  const handleViewDetail = useCallback(async (sale: Sale) => {
    setDetailLoading(true)
    setDetailSale(sale)
    try {
      const full = await saleService.getById(sale.id)
      const raw = (full as any)?.data ?? full
      if (raw) setDetailSale(raw as Sale)
    } catch {
      // Use the data we already have
    } finally {
      setDetailLoading(false)
    }
  }, [])

  const handleVoidSale = useCallback(async () => {
    if (!voidSale) return
    setVoidLoading(true)
    try {
      await saleService.anular(voidSale.id)
      toast({ title: 'Venta anulada', description: `La venta #${voidSale.numero_comprobante || voidSale.id} fue anulada.` })
      setVoidSale(null)
      refetch()
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Error al anular la venta'
      toast({ title: 'Error', description: msg, variant: 'destructive' })
    } finally {
      setVoidLoading(false)
    }
  }, [voidSale, refetch])

  return (
    <div className="flex flex-col h-full gap-3">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">Ventas</h1>
          <p className="text-xs text-muted-foreground">{total} registros</p>
        </div>
        <Link to="/sales/add">
          <Button size="sm" className="h-8 text-xs gap-1.5">
            <Plus size={14} />
            Nueva venta
          </Button>
        </Link>
      </div>

      {/* ── KPIs (compact inline) ── */}
      <div className="grid grid-cols-3 gap-2">
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-card border border-border/60">
          <div className="size-7 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
            <DollarSign size={14} className="text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-muted-foreground leading-none mb-0.5">Ingresos</p>
            <p className="text-sm font-bold text-foreground truncate tabular-nums">{loading ? '…' : formatCurrency(ingresos)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-card border border-border/60">
          <div className="size-7 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
            <ShoppingCart size={14} className="text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-muted-foreground leading-none mb-0.5">Ventas</p>
            <p className="text-sm font-bold text-foreground tabular-nums">{loading ? '…' : data.length}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-card border border-border/60">
          <div className="size-7 rounded-md bg-orange-500/10 flex items-center justify-center shrink-0">
            <TrendingUp size={14} className="text-orange-500" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-muted-foreground leading-none mb-0.5">Ticket prom.</p>
            <p className="text-sm font-bold text-foreground truncate tabular-nums">{loading ? '…' : formatCurrency(promedio)}</p>
          </div>
        </div>
      </div>

      {/* ── Filters (inline, no card wrapper) ── */}
      <div className="flex flex-wrap items-center gap-2 px-1">
        <div className="flex items-center gap-1.5">
          <Calendar size={13} className="text-muted-foreground" />
          <input
            type="date"
            aria-label="Desde"
            value={fechaDesde}
            onChange={(e) => { setFechaDesde(e.target.value); setPage(1); }}
            className="h-7 px-2 rounded-md border border-border/60 bg-background text-[11px] focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <span className="text-muted-foreground text-[11px]">—</span>
          <input
            type="date"
            aria-label="Hasta"
            value={fechaHasta}
            onChange={(e) => { setFechaHasta(e.target.value); setPage(1); }}
            className="h-7 px-2 rounded-md border border-border/60 bg-background text-[11px] focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <CreditCard size={13} className="text-muted-foreground" />
          <select
            aria-label="Método de pago"
            value={metodoPago}
            onChange={(e) => { setMetodoPago(e.target.value); setPage(1); }}
            className="h-7 px-2 rounded-md border border-border/60 bg-background text-[11px] focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="">Todos</option>
            <option value="efectivo">Efectivo</option>
            <option value="tarjeta">Tarjeta</option>
            <option value="transferencia">Transferencia</option>
            <option value="multiple">Múltiple</option>
          </select>
        </div>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="h-7 px-2 rounded-md text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors flex items-center gap-1"
          >
            <RotateCcw size={10} />
            Limpiar
          </button>
        )}
      </div>

      {/* ── Table ── */}
      <div className="flex-1 min-h-0">
        <DataTable
          data={data}
          columns={[
            { key: 'fecha', header: 'Fecha', render: (sale) => <span className="text-xs">{formatFecha(sale.fecha)}</span> },
            {
              key: 'numero_comprobante',
              header: 'Comprobante',
              render: (sale) => <span className="text-xs font-mono">{sale.numero_comprobante || '—'}</span>,
            },
            {
              key: 'cliente',
              header: 'Cliente',
              render: (sale) => <span className="text-xs">{sale.cliente?.nombre_completo || 'Mostrador'}</span>,
            },
            {
              key: 'metodo_pago',
              header: 'Pago',
              render: (sale) => (
                <Badge variant="outline" size="sm" className="text-[9px]">
                  {PAYMENT_LABELS[sale.metodo_pago] || sale.metodo_pago}
                </Badge>
              ),
            },
            {
              key: 'total',
              header: 'Total',
              align: 'right',
              render: (sale) => <span className="text-xs font-semibold tabular-nums">{formatCurrency(sale.total)}</span>,
            },
            {
              key: 'estado',
              header: 'Estado',
              render: (sale) => {
                const badge = getStatusBadge(sale.estado)
                return <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
              },
            },
            {
              key: 'acciones',
              header: '',
              align: 'right',
              render: (sale) => (
                <div className="flex items-center justify-end gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 text-muted-foreground hover:text-foreground"
                    title="Ver detalles"
                    onClick={() => handleViewDetail(sale)}
                  >
                    <Eye size={13} />
                  </Button>
                  {sale.estado === 'completada' && (
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-muted-foreground hover:text-primary"
                        title="Imprimir ticket"
                        onClick={() => handlePrintTicket(sale)}
                      >
                        <Printer size={13} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-muted-foreground hover:text-destructive"
                        title="Anular venta"
                        onClick={() => setVoidSale(sale)}
                      >
                        <Trash2 size={13} />
                      </Button>
                    </>
                  )}
                </div>
              ),
            },
          ]}
          rowKey={(sale) => sale.id}
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          loading={loading}
          error={error}
          onRetry={refetch}
          emptyMessage="No hay ventas registradas"
        />
      </div>

      {/* ── Detail Dialog ── */}
      <Dialog open={!!detailSale} onOpenChange={(open) => { if (!open) setDetailSale(null) }}>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>Detalle de Venta</DialogTitle>
            <DialogDescription>
              {detailSale && `Venta #${detailSale.numero_comprobante || detailSale.id}`}
            </DialogDescription>
          </DialogHeader>

          {detailLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 size={24} className="animate-spin text-muted-foreground" />
            </div>
          ) : detailSale ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Fecha</p>
                  <p className="font-medium">{formatFechaHora(detailSale.fecha)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Estado</p>
                  <Badge variant={getStatusBadge(detailSale.estado).variant}>
                    {getStatusBadge(detailSale.estado).label}
                  </Badge>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Cliente</p>
                  <p className="font-medium">{detailSale.cliente?.nombre_completo || 'Mostrador'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Método de pago</p>
                  <p className="font-medium">{PAYMENT_LABELS[detailSale.metodo_pago] || detailSale.metodo_pago}</p>
                </div>
              </div>

              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-muted-foreground">Producto</th>
                      <th className="text-right px-3 py-2 text-xs font-semibold text-muted-foreground">Cant.</th>
                      <th className="text-right px-3 py-2 text-xs font-semibold text-muted-foreground">P.Unit</th>
                      <th className="text-right px-3 py-2 text-xs font-semibold text-muted-foreground">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {(detailSale.items || []).map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-2">{item.producto_nombre}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{item.cantidad}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{formatCurrency(item.precio_unitario)}</td>
                        <td className="px-3 py-2 text-right font-medium tabular-nums">{formatCurrency(item.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <div className="w-48 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total</span>
                    <span className="font-bold text-base">{formatCurrency(detailSale.total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Recibido</span>
                    <span className="tabular-nums">{formatCurrency(detailSale.monto_recibido)}</span>
                  </div>
                  {Number(detailSale.cambio) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Cambio</span>
                      <span className="tabular-nums">{formatCurrency(detailSale.cambio)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          <DialogFooter>
            {detailSale && detailSale.estado === 'completada' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => { handlePrintTicket(detailSale); setDetailSale(null) }}
              >
                <Printer size={14} className="mr-1.5" />
                Imprimir ticket
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setDetailSale(null)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Void Confirmation Dialog ── */}
      <Dialog open={!!voidSale} onOpenChange={(open) => { if (!open) setVoidSale(null) }}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle size={18} />
              Anular venta
            </DialogTitle>
            <DialogDescription>
              ¿Estás seguro de anular la venta <strong>#{voidSale?.numero_comprobante || voidSale?.id}</strong>?
              Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>

          {voidSale && (
            <div className="text-sm space-y-1 px-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cliente</span>
                <span>{voidSale.cliente?.nombre_completo || 'Mostrador'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="font-semibold">{formatCurrency(voidSale.total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fecha</span>
                <span>{formatFecha(voidSale.fecha)}</span>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setVoidSale(null)} disabled={voidLoading}>
              Cancelar
            </Button>
            <Button variant="destructive" size="sm" onClick={handleVoidSale} disabled={voidLoading}>
              {voidLoading ? <Loader2 size={14} className="animate-spin mr-1.5" /> : <Trash2 size={14} className="mr-1.5" />}
              {voidLoading ? 'Anulando...' : 'Anular venta'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

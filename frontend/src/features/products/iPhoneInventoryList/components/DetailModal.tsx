import { useState } from 'react'
import { Smartphone, X, Package, DollarSign, Tag, Calendar, MapPin, Hash, ChevronLeft, ChevronRight } from 'lucide-react'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { formatCurrency } from '@/utils/currency'
import type { StockItem } from '@/types/stock.types'

interface DetailModalProps {
  item: StockItem | null
  open: boolean
  onClose: () => void
}

function ImageCarousel({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0)
  const hasMultiple = images.length > 1

  if (images.length === 0) {
    return (
      <div className="aspect-video bg-gradient-to-br from-blue-500/5 to-blue-600/10 flex items-center justify-center rounded-lg">
        <Smartphone size={48} className="text-blue-500/30" />
      </div>
    )
  }

  return (
    <div className="aspect-video relative bg-muted rounded-lg overflow-hidden group">
      <img src={images[current]} alt={name} className="w-full h-full object-contain" />
      {hasMultiple && (
        <>
          <button onClick={() => setCurrent(c => c > 0 ? c - 1 : images.length - 1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <ChevronLeft size={16} className="text-white" />
          </button>
          <button onClick={() => setCurrent(c => c < images.length - 1 ? c + 1 : 0)}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <ChevronRight size={16} className="text-white" />
          </button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
            {images.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition-colors ${i === current ? 'bg-white' : 'bg-white/40'}`} />
            ))}
          </div>
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/50 text-[10px] text-white font-medium">
            {current + 1}/{images.length}
          </div>
        </>
      )}
    </div>
  )
}

export function DetailModal({ item, open, onClose }: DetailModalProps) {
  if (!item) return null

  const notas = item.notas || ''
  const color = notas.match(/Color:\s*([^|]+)/)?.[1]?.trim() || ''
  const capacidad = notas.match(/Capacidad:\s*([^|]+)/)?.[1]?.trim() || ''
  const imei = notas.match(/IMEI:\s*([^|]+)/)?.[1]?.trim() || ''
  const serie = notas.match(/Serie:\s*([^|]+)/)?.[1]?.trim() || ''
  const ganancia = notas.match(/Ganancia:\s*([^|]+)/)?.[1]?.trim() || ''
  const accesoriosRaw = notas.match(/Accesorios:\s*(.+?)$/)?.[1]?.trim() || ''
  const images = item.imagen_url ? item.imagen_url.split(',').filter(Boolean) : []

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden">
        <div className="px-5 py-3 flex items-center justify-between border-b border-border/60">
          <h3 className="text-sm font-bold text-foreground">{item.nombre}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
            <X size={16} className="text-muted-foreground" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4 max-h-[70vh] overflow-auto">
          <ImageCarousel images={images} name={item.nombre} />

          <div className="grid grid-cols-2 gap-3">
            <InfoRow icon={<Tag size={13} />} label="Modelo" value={item.modelo || '—'} />
            <InfoRow icon={<Hash size={13} />} label="Código" value={item.codigo} mono />
            {color && <InfoRow icon={<div className="w-3 h-3 rounded-full bg-slate-700 border border-black/10" />} label="Color" value={color} />}
            {capacidad && <InfoRow icon={<Package size={13} />} label="Capacidad" value={capacidad} />}
            {imei && <InfoRow icon={<Hash size={13} />} label="IMEI" value={imei} mono />}
            {serie && <InfoRow icon={<Hash size={13} />} label="Serie" value={serie} mono />}
            <InfoRow icon={<DollarSign size={13} />} label="Costo" value={formatCurrency(Number(item.costo_unitario))} />
            <InfoRow icon={<DollarSign size={13} />} label="Precio venta" value={formatCurrency(Number(item.precio_venta))} bold />
            <InfoRow icon={<Package size={13} />} label="Stock" value={`${item.stock_actual} unidades`} />
            {ganancia && <InfoRow icon={<Tag size={13} />} label="Ganancia" value={`${ganancia}%`} />}
            <InfoRow icon={<Calendar size={13} />} label="Ingreso" value={new Date(item.fecha_ingreso).toLocaleDateString('es-AR')} />
            {item.ubicacion_almacen && <InfoRow icon={<MapPin size={13} />} label="Ubicación" value={item.ubicacion_almacen} />}
          </div>

          {accesoriosRaw && (
            <div className="border-t border-border/60 pt-3">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Accesorios incluidos</p>
              <div className="flex flex-wrap gap-1.5">
                {accesoriosRaw.split(',').map((a, i) => (
                  <span key={i} className="px-2 py-0.5 text-[10px] font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-full">
                    {a.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}

          {item.descripcion && (
            <div className="border-t border-border/60 pt-3">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Descripción</p>
              <p className="text-xs text-foreground">{item.descripcion}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function InfoRow({ icon, label, value, mono, bold }: { icon: React.ReactNode; label: string; value: string; mono?: boolean; bold?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] text-muted-foreground">{label}</p>
        <p className={`text-xs ${mono ? 'font-mono' : ''} ${bold ? 'font-bold text-foreground' : 'text-foreground'}`}>{value}</p>
      </div>
    </div>
  )
}

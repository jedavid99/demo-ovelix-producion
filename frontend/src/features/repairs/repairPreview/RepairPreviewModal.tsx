import { useEffect } from 'react';
import { Eye, Package, Wrench, User, Smartphone, Calendar, DollarSign, Shield, Camera, Copy, Phone, Check, Lock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { useRepairPreview } from './hooks/useRepairPreview';
import { LoadingState } from '@/shared/components/async/LoadingState';
import { GarantiaProgress } from '../components/GarantiaProgress';
import { SecurityPatternGrid } from '../components/SecurityPatternGrid';
import { parsePhotoEntry, formatPhotoDate } from '@/shared/lib/photoUtils';
import { toast } from '@/shared/components/ui/use-toast';
import { getEstadoConfig } from '@/config/estadosReparacion.config';
import type { RepairPreviewModalProps } from './types';

export default function RepairPreviewModal({ isOpen, onClose, repairId }: RepairPreviewModalProps) {
  const { loading, repairData, formatDate, formatCurrency, getPriorityBadge } = useRepairPreview(repairId, isOpen);
  useEffect(() => { if (!isOpen) return; }, [isOpen]);
  const r: any = repairData;
  const estadoCfg = r ? getEstadoConfig(r.estado) : null;
  const pri = r ? getPriorityBadge(r.prioridad || '') : null;

  const copyOrder = () => {
    navigator.clipboard.writeText(r.numero_reparacion || r.id);
    toast({ title: 'Copiado', description: `Orden ${r.numero_reparacion} copiada` });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden p-0 gap-0 flex flex-col">
        {/* Signature top accent like cinta de taller */}
        <div className="h-1 w-full bg-gradient-to-r from-primary via-amber-500 to-emerald-500 shrink-0" />
        <DialogHeader className="px-6 pt-4 pb-3 shrink-0 pr-10">
          <DialogTitle className="flex items-center gap-2.5 text-[15px] font-bold tracking-tight">
            <span className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center"><Eye className="h-3.5 w-3.5 text-primary" /></span>
            Ficha técnica
            <span className="text-xs font-normal text-muted-foreground">· detalle completo</span>
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="p-10"><LoadingState /></div>
        ) : repairData ? (
          <div className="flex-1 overflow-y-auto">
            <div className="px-6 pb-6 space-y-5">
              {/* Orden hero */}
              <div className="rounded-xl border bg-gradient-to-br from-card to-muted/20 p-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold tracking-widest uppercase text-muted-foreground">Orden</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-2xl font-mono font-bold tracking-tight">{r.numero_reparacion || r.id.slice(0, 8)}</p>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={copyOrder} aria-label="Copiar orden"><Copy className="h-3.5 w-3.5" /></Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(r.fecha_ingreso)}</span>
                    {r.fecha_estimada_entrega && <span>· est. {formatDate(r.fecha_estimada_entrega)}</span>}
                    {r.tecnico_asignado && <span className="hidden sm:inline">· {(typeof r.tecnico_asignado === 'string' ? r.tecnico_asignado : `${r.tecnico_asignado.nombre || ''} ${r.tecnico_asignado.apellido || ''}`.trim())}</span>}
                  </p>
                </div>
                <div className="flex flex-col gap-2 items-end">
                  {estadoCfg && (
                    <span className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold border" style={{ backgroundColor: `${estadoCfg.color}14`, borderColor: `${estadoCfg.color}30`, color: estadoCfg.color }}>
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: estadoCfg.color }} /> {estadoCfg.label}
                    </span>
                  )}
                  {pri && <Badge variant="outline" className={`${pri.bg} ${pri.text} ${pri.border} text-[11px] h-5`}>{pri.label}</Badge>}
                </div>
              </div>

              {/* Cliente / Dispositivo */}
              <div className="grid md:grid-cols-2 gap-3">
                <div className="rounded-xl border-l-4 border-l-primary bg-card p-4">
                  <p className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> Cliente</p>
                  <p className="font-medium mt-2 text-sm">{r.cliente?.nombre_completo || r.cliente_nombre || '—'}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>{r.cliente?.telefono || r.cliente_telefono || '—'}</span>
                    {(r.cliente?.telefono || r.cliente_telefono) && (
                      <a href={`tel:${r.cliente?.telefono || r.cliente_telefono}`} className="inline-flex items-center gap-1 text-primary hover:underline"><Phone className="h-3 w-3" /> Llamar</a>
                    )}
                    {r.cliente?.email && <span>· {r.cliente.email}</span>}
                  </div>
                  {r.cliente?.dni && <p className="text-xs text-muted-foreground mt-1">DNI {r.cliente.dni}</p>}
                </div>
                <div className="rounded-xl border-l-4 border-l-amber-500 bg-card p-4">
                  <p className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5"><Smartphone className="h-3.5 w-3.5" /> Dispositivo</p>
                  <p className="font-medium mt-2 text-sm">{[r.marca, r.modelo, r.dispositivo].filter(Boolean).join(' ') || '—'}</p>
                  <p className="text-xs text-muted-foreground mt-1">{r.numero_serie ? `SN ${r.numero_serie}` : ''} {r.imei ? `· IMEI ${r.imei}` : ''} {(!r.numero_serie && !r.imei) && '—'}</p>
                  {(r.color || r.almacenamiento) && <p className="text-xs text-muted-foreground">{[r.color, r.almacenamiento].filter(Boolean).join(' · ')}</p>}
                </div>
              </div>

              {/* Problema */}
              <div className="rounded-xl border bg-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5"><Wrench className="h-3.5 w-3.5" /> Diagnóstico</p>
                <div className="mt-3 space-y-3">
                  <div className="rounded-lg bg-muted/40 p-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Problema reportado</p>
                    <p className="text-sm mt-1 whitespace-pre-wrap leading-relaxed">{r.problema_reportado || '—'}</p>
                  </div>
                  {(r.diagnostico || r.diagnosis) && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase">Diagnóstico</p>
                      <p className="text-sm mt-1 whitespace-pre-wrap">{r.diagnostico || r.diagnosis}</p>
                    </div>
                  )}
                  {r.reparacion_realizada && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20 p-3">
                      <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase flex items-center gap-1"><Check className="h-3 w-3" /> Reparación realizada</p>
                      <p className="text-sm mt-1 whitespace-pre-wrap">{r.reparacion_realizada}</p>
                    </div>
                  )}
                  {r.notas && <p className="text-xs text-muted-foreground whitespace-pre-wrap bg-muted/30 rounded-lg p-3">Nota: {r.notas}</p>}
                </div>
              </div>

              {r.repuestos && r.repuestos.length > 0 && (
                <div className="rounded-xl border bg-card p-4">
                  <p className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5 mb-3"><Package className="h-3.5 w-3.5" /> Repuestos <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-[11px]">{r.repuestos.length}</span></p>
                  <div className="overflow-hidden rounded-lg border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50 text-xs text-muted-foreground">
                        <tr><th className="text-left font-semibold px-3 py-2">Repuesto</th><th className="text-center font-semibold w-16">Cant.</th><th className="text-right font-semibold px-3">Costo</th></tr>
                      </thead>
                      <tbody className="divide-y">
                        {r.repuestos.map((rep: any, i: number) => (
                          <tr key={i} className="hover:bg-muted/20"><td className="px-3 py-2">{rep.nombre}</td><td className="text-center">{rep.cantidad}</td><td className="text-right px-3">{formatCurrency(rep.costo_unitario)}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-3">
                <div className="rounded-xl border bg-card p-4">
                  <p className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5"><DollarSign className="h-3.5 w-3.5" /> Costos</p>
                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Repuestos</span><span>{formatCurrency(r.repuestos_total)}</span></div>
                    <div className="h-px bg-border" />
                    <div className="flex justify-between font-bold text-base"><span>Total</span><span className="text-primary">{formatCurrency(r.total_reparacion)}</span></div>
                  </div>
                </div>
                <div className={`rounded-xl border p-4 ${r.pagado ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/20' : 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/20'}`}>
                  <p className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5"><DollarSign className="h-3.5 w-3.5" /> Estado de pago</p>
                  <div className="mt-3 space-y-1.5">
                    {r.pagado ? (
                      <>
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Pagado</span>
                        </div>
                        {r.forma_pago && <p className="text-xs text-muted-foreground">Método: {r.forma_pago}</p>}
                        <p className="text-xs text-muted-foreground">Monto: {formatCurrency(r.abono || r.total_reparacion)}</p>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-orange-500" />
                          <span className="text-sm font-semibold text-orange-700 dark:text-orange-300">Pendiente de pago</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Total: {formatCurrency(r.total_reparacion)}</p>
                        {r.abono > 0 && <p className="text-xs text-muted-foreground">Abonó: {formatCurrency(r.abono)}</p>}
                        {r.abono > 0 && <p className="text-xs font-bold text-orange-700 dark:text-orange-300">Resta: {formatCurrency((r.total_reparacion || 0) - (r.abono || 0))}</p>}
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border bg-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5 mb-2"><Shield className="h-3.5 w-3.5" /> Garantía</p>
                <GarantiaProgress tiene_garantia={r.tiene_garantia || false} fecha_inicio_garantia={r.fecha_inicio_garantia} fecha_fin_garantia={r.fecha_fin_garantia} garantia_duracion={r.garantia_duracion} garantia_unidad={r.garantia_unidad} />
              </div>

              {/* Seguridad */}
              {r.tipo_seguridad && r.tipo_seguridad !== 'none' && (
                <div className="rounded-xl border bg-card p-4">
                  <p className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5 mb-3"><Lock className="h-3.5 w-3.5" /> Seguridad del dispositivo</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="rounded-lg bg-muted/40 p-3">
                        <p className="text-xs font-semibold text-muted-foreground uppercase">Tipo</p>
                        <p className="text-sm font-medium mt-1 capitalize">
                          {r.tipo_seguridad === 'pattern' ? 'Patrón' : r.tipo_seguridad === 'pin' ? 'PIN' : r.tipo_seguridad === 'fingerprint' ? 'Huella' : r.tipo_seguridad}
                        </p>
                      </div>
                      {r.pin_acceso && (
                        <div className="rounded-lg bg-muted/40 p-3">
                          <p className="text-xs font-semibold text-muted-foreground uppercase">PIN / Clave</p>
                          <p className="text-sm font-mono font-bold mt-1">{r.pin_acceso}</p>
                        </div>
                      )}
                    </div>
                    {r.tipo_seguridad === 'pattern' && r.patron_puntos && r.patron_puntos.length > 0 && (
                      <div className="flex flex-col items-center gap-2">
                        <p className="text-xs font-semibold text-muted-foreground uppercase">Patrón de desbloqueo</p>
                        <SecurityPatternGrid
                          patronPuntos={Array.isArray(r.patron_puntos) ? r.patron_puntos : String(r.patron_puntos).split(',').map(Number)}
                          secuenciaPatron={r.secuencia_patron ? (Array.isArray(r.secuencia_patron) ? r.secuencia_patron : String(r.secuencia_patron).split(',').map(Number)) : undefined}
                          size={140}
                        />
                        {r.secuencia_patron && (
                          <p className="text-[10px] text-muted-foreground font-mono">
                            Secuencia: {(Array.isArray(r.secuencia_patron) ? r.secuencia_patron : String(r.secuencia_patron).split(',').map(Number)).map(n => n + 1).join(' → ')}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {((r.fotos_antes?.length || 0) > 0 || (r.fotos_despues?.length || 0) > 0) && (
                <div className="rounded-xl border bg-card p-4 space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5"><Camera className="h-3.5 w-3.5" /> Evidencias</p>
                  {r.fotos_antes?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Antes · {r.fotos_antes.length}</p>
                      <div className="grid grid-cols-3 gap-2">
                        {r.fotos_antes.map((e: string, i: number) => { const p = parsePhotoEntry(e); return (
                          <div key={i} className="aspect-square rounded-lg overflow-hidden border bg-muted relative"><img src={p.url} alt={`antes ${i+1}`} loading="lazy" className="w-full h-full object-cover" />{p.uploadedAt && <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[10px] px-1.5 py-1 flex items-center gap-1"><Calendar className="w-3 h-3" /><span className="truncate">{formatPhotoDate(p.uploadedAt)}</span></div>}</div>
                        ); })}
                      </div>
                    </div>
                  )}
                  {r.fotos_despues?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Después · {r.fotos_despues.length}</p>
                      <div className="grid grid-cols-3 gap-2">
                        {r.fotos_despues.map((e: string, i: number) => { const p = parsePhotoEntry(e); return (
                          <div key={i} className="aspect-square rounded-lg overflow-hidden border bg-muted relative"><img src={p.url} alt={`despues ${i+1}`} loading="lazy" className="w-full h-full object-cover" />{p.uploadedAt && <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[10px] px-1.5 py-1 flex items-center gap-1"><Calendar className="w-3 h-3" /><span className="truncate">{formatPhotoDate(p.uploadedAt)}</span></div>}</div>
                        ); })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : null}

        <div className="px-6 py-3 flex items-center justify-end border-t bg-muted/20 shrink-0">
          <Button variant="outline" size="sm" onClick={onClose} className="h-8">Cerrar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

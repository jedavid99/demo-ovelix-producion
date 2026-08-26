import { useEffect } from 'react';
import { Eye, Info, Package, Wrench, User, Smartphone, Calendar, DollarSign, Shield, Camera } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { useRepairPreview } from './hooks/useRepairPreview';
import { LoadingState } from '@/shared/components/async/LoadingState';
import { GarantiaProgress } from '../components/GarantiaProgress';
import { parsePhotoEntry, formatPhotoDate } from '@/shared/lib/photoUtils';
import type { RepairPreviewModalProps } from './types';

export default function RepairPreviewModal({ isOpen, onClose, repairId }: RepairPreviewModalProps) {
  const { loading, repairData, formatDate, formatCurrency, getStatusBadge, getPriorityBadge } = useRepairPreview(repairId, isOpen);

  useEffect(() => {
    if (!isOpen) return;
  }, [isOpen]);

  const r: any = repairData;
  const status = r ? getStatusBadge(r.estado || '') : null;
  const priority = r ? getPriorityBadge(r.prioridad || '') : null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden p-0 gap-0 flex flex-col">
        <DialogHeader className="px-6 pt-5 pb-3 border-b border-border/60 shrink-0 pr-10">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <Eye className="h-4 w-4 text-muted-foreground" />
            Detalle de Reparación
          </DialogTitle>
          {!loading && repairData && (
            <div className="flex gap-2 mt-3">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-foreground text-background border-foreground">
                <Info className="h-3.5 w-3.5" /> Detalle completo
              </span>
            </div>
          )}
        </DialogHeader>

        {loading ? (
          <div className="p-12"><LoadingState /></div>
        ) : repairData ? (
          <div className="flex-1 overflow-y-auto">
            <div className="p-6 space-y-6">
              {/* Orden + estado */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">N° de Orden</p>
                  <p className="text-2xl font-bold tracking-tight">{r.numero_reparacion || r.id}</p>
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5"><Calendar className="h-3 w-3" /> Ingreso: {formatDate(r.fecha_ingreso)} {r.fecha_estimada_entrega && <>· Est. entrega: {formatDate(r.fecha_estimada_entrega)}</>}</p>
                </div>
                <div className="flex gap-2">
                  {status && <Badge variant={status.variant as any}>{status.label}</Badge>}
                  {priority && <Badge variant={priority.variant as any}>{priority.label}</Badge>}
                </div>
              </div>

              {/* Cliente / Dispositivo */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-xl border bg-card p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> Cliente</p>
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{r.cliente?.nombre_completo || r.cliente_nombre || '—'}</p>
                    <p className="text-muted-foreground">{r.cliente?.telefono || r.cliente_telefono || '—'} {r.cliente?.email ? `· ${r.cliente.email}` : ''}</p>
                    {r.cliente?.dni && <p className="text-xs text-muted-foreground">DNI: {r.cliente.dni}</p>}
                  </div>
                </div>
                <div className="rounded-xl border bg-card p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"><Smartphone className="h-3.5 w-3.5" /> Dispositivo</p>
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{[r.marca, r.modelo, r.dispositivo].filter(Boolean).join(' ') || '—'}</p>
                    {(r.numero_serie || r.imei) && <p className="text-muted-foreground text-xs">Serie: {r.numero_serie || '—'} {r.imei ? `· IMEI: ${r.imei}` : ''}</p>}
                    {(r.color || r.almacenamiento) && <p className="text-xs text-muted-foreground">{r.color || ''} {r.almacenamiento || ''}</p>}
                  </div>
                </div>
              </div>

              {/* Problema / diagnóstico / reparación */}
              <div className="rounded-xl border bg-card p-4 space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"><Wrench className="h-3.5 w-3.5" /> Problema reportado</p>
                  <p className="text-sm mt-1 whitespace-pre-wrap">{r.problema_reportado || '—'}</p>
                </div>
                {(r.diagnostico || r.diagnosis) && (
                  <>
                    <div className="h-px bg-border my-2" />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase">Diagnóstico</p>
                      <p className="text-sm mt-1 whitespace-pre-wrap">{r.diagnostico || r.diagnosis}</p>
                    </div>
                  </>
                )}
                {r.reparacion_realizada && (
                  <>
                    <div className="h-px bg-border my-2" />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase">Reparación realizada</p>
                      <p className="text-sm mt-1 whitespace-pre-wrap">{r.reparacion_realizada}</p>
                    </div>
                  </>
                )}
                {r.notas && (
                  <>
                    <div className="h-px bg-border my-2" />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase">Notas internas</p>
                      <p className="text-sm mt-1 whitespace-pre-wrap text-muted-foreground">{r.notas}</p>
                    </div>
                  </>
                )}
              </div>

              {/* Repuestos */}
              {r.repuestos && r.repuestos.length > 0 && (
                <div className="rounded-xl border bg-card p-4">
                  <p className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 mb-3"><Package className="h-3.5 w-3.5" /> Repuestos ({r.repuestos.length})</p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-xs text-muted-foreground border-b">
                          <th className="text-left font-semibold py-1.5">Repuesto</th>
                          <th className="text-center font-semibold">Cant.</th>
                          <th className="text-right font-semibold">Costo unit.</th>
                        </tr>
                      </thead>
                      <tbody>
                        {r.repuestos.map((rep: any, i: number) => (
                          <tr key={i} className="border-b last:border-0">
                            <td className="py-1.5">{rep.nombre}</td>
                            <td className="text-center">{rep.cantidad}</td>
                            <td className="text-right">{formatCurrency(rep.costo_unitario)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Costos y garantía */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-xl border bg-card p-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"><DollarSign className="h-3.5 w-3.5" /> Costos</p>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Mano de obra</span><span>{formatCurrency(r.mano_obra)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Repuestos</span><span>{formatCurrency(r.repuestos_total)}</span></div>
                  <div className="h-px bg-border" />
                  <div className="flex justify-between text-base font-bold"><span>Total</span><span className="text-primary">{formatCurrency(r.total_reparacion)}</span></div>
                  {r.forma_pago && <p className="text-xs text-muted-foreground">Pago: {r.forma_pago}</p>}
                </div>
                <div className="rounded-xl border bg-card p-4">
                  <p className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 mb-2"><Shield className="h-3.5 w-3.5" /> Garantía</p>
                  <GarantiaProgress
                    tiene_garantia={r.tiene_garantia || false}
                    fecha_inicio_garantia={r.fecha_inicio_garantia}
                    fecha_fin_garantia={r.fecha_fin_garantia}
                    garantia_duracion={r.garantia_duracion}
                    garantia_unidad={r.garantia_unidad}
                  />
                  {r.tecnico_asignado && (
                    <p className="text-xs text-muted-foreground mt-3">Técnico: <span className="text-foreground font-medium">{typeof r.tecnico_asignado === 'string' ? r.tecnico_asignado : `${r.tecnico_asignado.nombre || ''} ${r.tecnico_asignado.apellido || ''}`.trim()}</span></p>
                  )}
                </div>
              </div>

              {((r.fotos_antes && r.fotos_antes.length > 0) || (r.fotos_despues && r.fotos_despues.length > 0)) && (
                <div className="rounded-xl border bg-card p-4 space-y-4">
                  <p className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"><Camera className="h-3.5 w-3.5" /> Fotos de evidencia</p>
                  {r.fotos_antes && r.fotos_antes.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Antes ({r.fotos_antes.length})</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {r.fotos_antes.map((entry: string, i: number) => {
                          const photo = parsePhotoEntry(entry);
                          return (
                            <div key={i} className="aspect-square rounded-lg overflow-hidden bg-muted border relative group">
                              <img src={photo.url} alt={`foto antes ${i + 1}`} loading="lazy" className="w-full h-full object-cover" />
                              {photo.uploadedAt && (
                                <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[10px] px-2 py-1 flex items-center gap-1">
                                  <Calendar className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{formatPhotoDate(photo.uploadedAt)}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {r.fotos_despues && r.fotos_despues.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2">Después ({r.fotos_despues.length})</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {r.fotos_despues.map((entry: string, i: number) => {
                          const photo = parsePhotoEntry(entry);
                          return (
                            <div key={i} className="aspect-square rounded-lg overflow-hidden bg-muted border relative group">
                              <img src={photo.url} alt={`foto después ${i + 1}`} loading="lazy" className="w-full h-full object-cover" />
                              {photo.uploadedAt && (
                                <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[10px] px-2 py-1 flex items-center gap-1">
                                  <Calendar className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{formatPhotoDate(photo.uploadedAt)}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : null}

        <div className="px-6 py-4 flex items-center justify-end border-t border-border/60 shrink-0">
          <Button variant="outline" size="sm" onClick={onClose}>Cerrar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

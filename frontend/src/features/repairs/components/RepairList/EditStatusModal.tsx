import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Textarea } from '@/shared/components/ui/textarea';
import { ChevronDown, ArrowRight, Lock, AlertTriangle, CheckCircle, DollarSign } from 'lucide-react';
import { toast } from '@/shared/components/ui/use-toast';
import { repairService } from '@/services/repairService';
import { ESTADOS_CONFIG } from '@/config/estadosReparacion.config';
import { usePermittedStates } from '@/hooks/usePermittedStates';
import api from '@/services/api';

interface RepairPaymentData {
  total_reparacion: number;
  pagado: boolean;
  abono: number;
  metodo_pago?: string;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount);

// Estados que muestran recordatorio de cobro
const ESTADOS_CON_RECUERDO_COBRO = ['LISTO_PARA_RETIRAR', 'GARANTIA_LISTO'];
// Estado que bloquea si no está pagado
const ESTADO_BLOQUEA_SIN_PAGO = 'ENTREGADO_AL_CLIENTE';

interface EditStatusModalProps {
  open: boolean;
  onClose: () => void;
  repairId: string;
  currentStatus: string;
  onSuccess: () => void;
}

export const EditStatusModal: React.FC<EditStatusModalProps> = ({ open, onClose, repairId, currentStatus, onSuccess }) => {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const [actualCurrentStatus, setActualCurrentStatus] = useState(currentStatus);
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { permitted, loading: loadingPermitted } = usePermittedStates(repairId);
  const [paymentData, setPaymentData] = useState<RepairPaymentData | null>(null);

  useEffect(() => {
    if (open && repairId) {
      const exists = !!ESTADOS_CONFIG[currentStatus];
      setActualCurrentStatus(currentStatus);
      setSelectedStatus(exists ? currentStatus : '');
      setNote('');
      setIsDropdownOpen(false);
      setPaymentData(null);

      api.get(`/repairs/${repairId}`)
        .then((res) => {
          const d = res.data?.data || res.data;
          const status = d?.estado || currentStatus;
          if (status !== currentStatus) {
            setActualCurrentStatus(status);
            if (ESTADOS_CONFIG[status]) setSelectedStatus(status);
          }
          setPaymentData({
            total_reparacion: parseFloat(d?.total_reparacion) || parseFloat(d?.costo_estimado) || 0,
            pagado: d?.pagado || false,
            abono: parseFloat(d?.abono) || 0,
            metodo_pago: d?.forma_pago || d?.metodo_pago || '',
          });
        })
        .catch(() => {});
    }
  }, [open, repairId, currentStatus]);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsDropdownOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const currentOption = ESTADOS_CONFIG[actualCurrentStatus];
  const selectedOption = ESTADOS_CONFIG[selectedStatus];
  const hasChange = selectedStatus !== actualCurrentStatus && selectedStatus !== '';
  const noPermitted = !loadingPermitted && permitted.length === 0;

  const remainingBalance = paymentData
    ? Math.max(0, paymentData.total_reparacion - paymentData.abono)
    : 0;
  const isPaid = paymentData?.pagado || remainingBalance <= 0;
  const isDelivering = selectedStatus === ESTADO_BLOQUEA_SIN_PAGO;
  const showsReminder = ESTADOS_CON_RECUERDO_COBRO.includes(selectedStatus);
  const blockDelivery = isDelivering && !isPaid && paymentData !== null && remainingBalance > 0;

  const handleSave = async () => {
    if (!hasChange || blockDelivery) { onClose(); return; }
    try {
      setIsSaving(true);
      await repairService.updateStatus(repairId, { estado: selectedStatus, nota: note });
      toast({ title: 'Estado actualizado', description: `${currentOption?.label} → ${selectedOption?.label}` });
      onSuccess();
      onClose();
      setNote('');
    } catch (error: any) {
      toast({ title: 'Error', description: error.response?.data?.message || 'No se pudo actualizar el estado', variant: 'destructive' });
    } finally { setIsSaving(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="text-base font-bold tracking-tight">Cambiar estado</DialogTitle>
          <p className="text-xs text-muted-foreground font-normal mt-1">
            {noPermitted
              ? 'Este estado no permite cambios.'
              : 'Elegí el siguiente estado — no podés volver atrás'}
          </p>
        </DialogHeader>

        <div className="space-y-4">
          {/* Preview: actual → nuevo */}
          <div className="rounded-xl border bg-muted/30 p-3 flex items-center gap-2">
            <div className="flex-1 min-w-0 rounded-lg bg-background border px-3 py-2 flex items-start gap-2">
              <span className="h-2 w-2 rounded-full shrink-0 mt-1.5" style={{ backgroundColor: currentOption?.color || '#95A5A6' }} />
              <span className="text-xs font-medium leading-tight flex-1 break-words" title={currentOption?.label || actualCurrentStatus}>{currentOption?.label || actualCurrentStatus}</span>
              <span className="text-[11px] text-muted-foreground shrink-0 self-center">Actual</span>
            </div>
            <ArrowRight className={`h-4 w-4 shrink-0 ${hasChange ? 'text-primary' : 'text-muted-foreground/40'}`} />
            <div className={`flex-1 min-w-0 rounded-lg border px-3 py-2 flex items-start gap-2 ${hasChange ? 'bg-primary/5 border-primary/20' : 'bg-background'}`}>
              <span className="h-2 w-2 rounded-full shrink-0 mt-1.5" style={{ backgroundColor: selectedOption?.color || '#95A5A6' }} />
              <span className="text-xs font-medium leading-tight flex-1 break-words" title={selectedOption?.label || ''}>{selectedOption?.label || '—'}</span>
              {hasChange && <span className="text-[11px] font-semibold text-primary shrink-0 self-center">Nuevo</span>}
            </div>
          </div>

          {/* Info de pago */}
          {paymentData && paymentData.total_reparacion > 0 && (
            <div className={`rounded-xl border-2 p-4 ${
              isPaid
                ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30'
                : 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30'
            }`}>
              <div className="flex items-start gap-3">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${
                  isPaid ? 'bg-emerald-100 dark:bg-emerald-900/50' : 'bg-orange-100 dark:bg-orange-900/50'
                }`}>
                  {isPaid ? (
                    <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <DollarSign className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-semibold uppercase tracking-wider ${
                    isPaid ? 'text-emerald-800 dark:text-emerald-200' : 'text-orange-800 dark:text-orange-200'
                  }`}>
                    Estado de pago
                  </p>
                  <div className="mt-1 space-y-0.5">
                    {isPaid ? (
                      <>
                        <p className="text-sm font-medium text-emerald-900 dark:text-emerald-100">
                          Pagado {paymentData.metodo_pago ? `(${paymentData.metodo_pago})` : ''}
                        </p>
                        <p className="text-xs text-emerald-700 dark:text-emerald-300">
                          Monto: {formatCurrency(paymentData.abono || paymentData.total_reparacion)}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-orange-900 dark:text-orange-100">
                          Total: {formatCurrency(paymentData.total_reparacion)}
                        </p>
                        {paymentData.abono > 0 && (
                          <p className="text-xs text-orange-700 dark:text-orange-300">
                            Abonó: {formatCurrency(paymentData.abono)}
                          </p>
                        )}
                        <p className="text-sm font-bold text-orange-900 dark:text-orange-100">
                          Resta: {formatCurrency(remainingBalance)}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bloqueo: no se puede entregar sin pagar */}
          {blockDelivery && (
            <div className="rounded-xl border-2 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-red-800 dark:text-red-200">
                    No se puede entregar sin cobrar
                  </p>
                  <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">
                    El cliente debe <strong>{formatCurrency(remainingBalance)}</strong>. Cobrá antes de marcar como entregado.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Recordatorio: estás por entregar y falta cobro */}
          {showsReminder && !isPaid && !blockDelivery && (
            <div className="rounded-xl border-2 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                    Recordá cobrar {formatCurrency(remainingBalance)} antes de entregar
                  </p>
                </div>
              </div>
            </div>
          )}

          {loadingPermitted && <p className="text-xs text-muted-foreground">Cargando estados disponibles...</p>}

          {noPermitted ? (
            <div className="rounded-lg bg-muted/50 px-4 py-6 flex flex-col items-center gap-2 text-center">
              <Lock className="h-5 w-5 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Este estado es final y no permite cambios.</p>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Nuevo estado</label>
              <div ref={dropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-full min-h-10 px-3 py-2 rounded-lg border bg-background text-sm flex items-center justify-between gap-2 hover:border-primary/30 transition-colors"
                >
                  <span className="flex items-center gap-2 min-w-0 flex-1 text-left">
                    {selectedOption && <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: selectedOption.color }} />}
                    <span className="leading-tight break-words" title={selectedOption?.label || ''}>{selectedOption?.label || 'Seleccionar estado...'}</span>
                  </span>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {isDropdownOpen && (
                  <div className="absolute z-50 w-full mt-1 bg-background border rounded-xl shadow-lg max-h-52 overflow-y-auto">
                    {permitted.map((k) => {
                      const c = ESTADOS_CONFIG[k];
                      const active = k === selectedStatus;
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => { setSelectedStatus(k); setIsDropdownOpen(false); }}
                          className={`w-full px-3 py-2.5 text-sm flex items-center gap-2 hover:bg-accent text-left ${active ? 'bg-accent font-medium' : ''}`}
                        >
                          <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: c?.color }} />
                          <span className="flex-1 leading-tight break-words text-left">{c?.label}</span>
                          {active && <span className="text-primary shrink-0">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {!noPermitted && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                Nota <span className="font-normal normal-case text-muted-foreground/70">— opcional</span>
              </label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Motivo del cambio, detalle para el cliente..."
                rows={3}
                className="resize-none"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          {!noPermitted && (
            <Button
              size="sm"
              onClick={handleSave}
              disabled={isSaving || !hasChange || blockDelivery}
              className="min-w-[100px]"
            >
              {isSaving ? 'Guardando...' : blockDelivery ? 'Cobrar primero' : 'Guardar cambio'}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

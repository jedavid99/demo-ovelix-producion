import React from 'react';
import { ArrowLeft, User, Smartphone, Phone, Hash, Lock, CreditCard, CheckCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getEstadoConfig } from '@/config/estadosReparacion.config';
import { formatCurrency } from './RepairEdit.types';
import type { RepairData, FormData } from './RepairEdit.types';

interface EditHeaderProps {
  repairData: RepairData | null;
  formData: FormData;
}

export const EditHeader: React.FC<EditHeaderProps> = ({ repairData, formData }) => {
  const navigate = useNavigate();
  const estadoConfig = getEstadoConfig(formData.estado);

  const hasSecurity = formData.tipo_seguridad && formData.tipo_seguridad !== 'none';
  const hasPassword = formData.tipo_seguridad === 'pin' && formData.pin_acceso;
  const hasPattern = formData.tipo_seguridad === 'pattern' && (formData.patron_puntos || formData.secuencia_patron);
  const isPaid = formData.pagado;
  const totalOwed = (formData.total_reparacion || 0) - (formData.monto_pagado || 0);

  return (
    <div className="mb-6">
      {/* Header con stripe */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="bg-primary px-5 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/reparaciones/list')}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-gray-900 transition-colors hover:bg-white"
                aria-label="Volver"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90">
                  {repairData?.numero_reparacion || `#${repairData?.id?.slice(0, 8)}`}
                </p>
                <h1 className="text-lg font-bold text-white leading-tight">Editar Reparación</h1>
              </div>
            </div>
            <span
              className="rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] border"
              style={{
                backgroundColor: estadoConfig.color + '20',
                color: 'white',
                borderColor: 'rgba(255,255,255,0.3)',
              }}
            >
              {estadoConfig.label}
            </span>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Info principal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 text-primary shrink-0">
                <User className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Cliente</p>
                <p className="text-sm font-medium truncate">{repairData?.cliente_nombre || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-100 text-emerald-600 shrink-0">
                <Smartphone className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Dispositivo</p>
                <p className="text-sm font-medium truncate">
                  {[repairData?.marca, repairData?.modelo].filter(Boolean).join(' ') || repairData?.dispositivo || '—'}
                </p>
              </div>
            </div>
            {repairData?.cliente_telefono && (
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-purple-100 text-purple-600 shrink-0">
                  <Phone className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Teléfono</p>
                  <p className="text-sm font-medium">{repairData.cliente_telefono}</p>
                </div>
              </div>
            )}
            {repairData?.cliente_dni && (
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-amber-100 text-amber-600 shrink-0">
                  <Hash className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">DNI</p>
                  <p className="text-sm font-medium">{repairData.cliente_dni}</p>
                </div>
              </div>
            )}
          </div>

          {/* Info de seguridad (solo si tiene datos) */}
          {hasSecurity && (
            <div className="rounded-xl border-2 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/50 shrink-0">
                  <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-amber-800 dark:text-amber-200 uppercase tracking-wider">Seguridad del dispositivo</p>
                  <div className="mt-1 space-y-0.5">
                    <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                      Tipo: {formData.tipo_seguridad === 'pin' ? 'PIN / Contraseña' : formData.tipo_seguridad === 'pattern' ? 'Patrón' : 'Huella'}
                    </p>
                    {hasPassword && (
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        Contraseña: <span className="font-mono font-bold">{formData.pin_acceso}</span>
                      </p>
                    )}
                    {hasPattern && formData.patron_puntos && (
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        Patrón: <span className="font-mono font-bold">{formData.patron_puntos}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Info de pago */}
          <div className={`rounded-xl border-2 p-4 ${isPaid ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30' : 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30'}`}>
            <div className="flex items-start gap-3">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${isPaid ? 'bg-emerald-100 dark:bg-emerald-900/50' : 'bg-orange-100 dark:bg-orange-900/50'}`}>
                {isPaid ? (
                  <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-semibold uppercase tracking-wider ${isPaid ? 'text-emerald-800 dark:text-emerald-200' : 'text-orange-800 dark:text-orange-200'}`}>
                  Estado de pago
                </p>
                <div className="mt-1">
                  {isPaid ? (
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium text-emerald-900 dark:text-emerald-100">
                        Pagado: {formatCurrency(formData.monto_pagado || formData.total_reparacion || 0)}
                      </p>
                      {formData.metodo_pago && (
                        <p className="text-sm text-emerald-800 dark:text-emerald-200">
                          Método: {formData.metodo_pago === 'efectivo' ? 'Efectivo' : formData.metodo_pago === 'transferencia' ? 'Transferencia' : formData.metodo_pago === 'tarjeta' ? 'Tarjeta' : formData.metodo_pago}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-0.5">
                      {formData.monto_pagado > 0 ? (
                        <>
                          <p className="text-sm font-medium text-orange-900 dark:text-orange-100">
                            Abonó: {formatCurrency(formData.monto_pagado)}
                          </p>
                          <p className="text-sm text-orange-800 dark:text-orange-200">
                            Resta: <span className="font-bold">{formatCurrency(totalOwed)}</span>
                          </p>
                        </>
                      ) : (
                        <p className="text-sm font-medium text-orange-900 dark:text-orange-100">
                          Pendiente: {formatCurrency(formData.total_reparacion || 0)}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { CreditCard, CheckCircle, XCircle } from 'lucide-react';
import { formatCurrency } from './RepairEdit.types';
import type { FormData } from './RepairEdit.types';
import { inputClass, selectClass, labelClass } from './editStyles';

const METODO_PAGO_OPTIONS = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'transferencia', label: 'Transferencia' },
  { value: 'tarjeta', label: 'Tarjeta' },
  { value: 'cuotas', label: 'Cuotas' },
];

interface EditPaymentFormProps {
  formData: FormData;
  setFormData: (data: FormData | ((prev: FormData) => FormData)) => void;
}

export const EditPaymentForm: React.FC<EditPaymentFormProps> = ({
  formData,
  setFormData,
}) => {
  const handleTogglePagado = () => {
    if (formData.pagado) return;
    setFormData((prev) => {
      const nuevoPagado = !prev.pagado;
      return {
        ...prev,
        pagado: nuevoPagado,
        monto_pagado: nuevoPagado ? prev.total_reparacion : 0,
      };
    });
  };

  const handleMontoPagadoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (formData.pagado) return;
    const value = parseFloat(e.target.value);
    setFormData((prev) => ({
      ...prev,
      monto_pagado: isNaN(value) ? 0 : value,
    }));
  };

  const isPaidLocked = formData.pagado === true;
  const montoPagado = formData.monto_pagado || 0;
  const totalReparacion = formData.total_reparacion || 0;
  const saldo = totalReparacion - montoPagado;

  return (
    <div className="space-y-4">
      {/* Editable total */}
      <div className="space-y-1.5">
        <label className={labelClass}>Precio total de la reparación</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.total_reparacion || ''}
            onChange={(e) => setFormData({ ...formData, total_reparacion: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
            className={`${inputClass} pl-7 font-mono font-semibold text-lg`}
          />
        </div>
      </div>

      {/* Resumen rápido */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border bg-muted/30 p-3 text-center">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Pagado</p>
          <p className="text-base font-bold font-mono text-foreground mt-0.5">{formatCurrency(montoPagado)}</p>
        </div>
        <div className={`rounded-xl border p-3 text-center ${saldo > 0 ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800' : 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800'}`}>
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Saldo</p>
          <p className={`text-base font-bold font-mono mt-0.5 ${saldo > 0 ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'}`}>{formatCurrency(saldo > 0 ? saldo : 0)}</p>
        </div>
      </div>

      {/* Toggle de pago */}
      <div className={`rounded-xl border-2 p-4 transition-colors ${formData.pagado ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/10' : 'border-border'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${formData.pagado ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-muted'}`}>
              {formData.pagado ? (
                <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <XCircle className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {formData.pagado ? 'Pagado' : 'No pagado'}
              </p>
              <p className="text-xs text-muted-foreground">
                {formData.pagado ? 'El pago ya fue registrado' : 'Marcar cuando el cliente pague'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleTogglePagado}
            disabled={isPaidLocked}
            aria-checked={formData.pagado}
            role="switch"
            className={`
              relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors
              ${formData.pagado ? 'bg-emerald-500' : 'bg-input'}
              ${isPaidLocked ? 'opacity-70 cursor-not-allowed' : ''}
            `}
          >
            <span
              className={`
                pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-lg transition-transform
                ${formData.pagado ? 'translate-x-5' : 'translate-x-0.5'}
              `}
            />
          </button>
        </div>
        {isPaidLocked && (
          <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">
            ✓ El pago fue registrado y no se puede deshacer
          </p>
        )}
      </div>

      {/* Método y monto */}
      {!isPaidLocked && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className={labelClass}>Método de Pago</label>
            <select
              value={formData.metodo_pago}
              onChange={(e) => setFormData({ ...formData, metodo_pago: e.target.value })}
              className={selectClass}
            >
              <option value="">Seleccionar método</option>
              {METODO_PAGO_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Monto que paga el cliente</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                max={totalReparacion}
                value={formData.monto_pagado || ''}
                onChange={handleMontoPagadoChange}
                placeholder="0.00"
                className={`${inputClass} pl-7 font-mono`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

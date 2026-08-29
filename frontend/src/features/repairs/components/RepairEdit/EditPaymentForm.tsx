import React from 'react';
import { CreditCard } from 'lucide-react';
import { formatCurrency } from './RepairEdit.types';
import type { FormData } from './RepairEdit.types';
import { inputClass, selectClass, labelClass } from './editStyles';

const METODO_PAGO_OPTIONS = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'transferencia', label: 'Transferencia Bancaria' },
  { value: 'tarjeta', label: 'Tarjeta de Crédito' },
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

  return (
    <div className="space-y-4">
      {/* Toggle de pago */}
      <div className="rounded-xl border-2 border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <CreditCard className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Estado de pago</p>
              <p className="text-xs text-muted-foreground">
                {formData.pagado ? 'Pago registrado — no se puede revertir' : 'Marcar como pagado'}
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
              relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors
              ${formData.pagado ? 'bg-primary' : 'bg-input'}
              ${isPaidLocked ? 'opacity-70 cursor-not-allowed' : ''}
            `}
          >
            <span
              className={`
                pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-lg transition-transform
                ${formData.pagado ? 'translate-x-5' : 'translate-x-0'}
              `}
            />
          </button>
        </div>
        {isPaidLocked && (
          <p className="mt-2 text-xs text-muted-foreground">
            El estado de pago ya fue registrado como Pagado y no puede modificarse.
          </p>
        )}
      </div>

      {/* Método de pago */}
      <div className="space-y-1.5">
        <label className={labelClass}>Método de Pago</label>
        <select
          value={formData.metodo_pago}
          onChange={(e) => setFormData({ ...formData, metodo_pago: e.target.value })}
          disabled={isPaidLocked}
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

      {/* Resumen de montos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border-2 border-border p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Total reparación</p>
          <p className="text-lg font-bold font-mono text-foreground">
            {formatCurrency(formData.total_reparacion)}
          </p>
        </div>
        <div className="rounded-xl border-2 border-border p-4">
          <label htmlFor="montoPagado" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">
            Monto pagado
          </label>
          <input
            id="montoPagado"
            type="number"
            step="0.01"
            min="0"
            value={formData.monto_pagado || ''}
            onChange={handleMontoPagadoChange}
            disabled={isPaidLocked}
            className={`${inputClass} font-mono font-bold text-lg h-auto py-1`}
          />
        </div>
      </div>
    </div>
  );
};

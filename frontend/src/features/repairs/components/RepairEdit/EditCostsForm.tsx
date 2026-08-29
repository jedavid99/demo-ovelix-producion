import React from 'react';
import { DollarSign } from 'lucide-react';
import { formatCurrency } from './RepairEdit.types';
import type { FormData } from './RepairEdit.types';
import { inputClass, disabledInputClass, labelClass } from './editStyles';

interface EditCostsFormProps {
  formData: FormData;
  setFormData: (data: FormData | ((prev: FormData) => FormData)) => void;
}

export const EditCostsForm: React.FC<EditCostsFormProps> = ({
  formData,
  setFormData,
}) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className={labelClass}>Mano de Obra</label>
          <div className="relative">
            <DollarSign className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="number"
              value={formData.costo_mano_obra || ''}
              onChange={(e) => setFormData({ ...formData, costo_mano_obra: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              min={0}
              step={0.01}
              className={`${inputClass} pl-9 font-mono`}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className={labelClass}>Piezas (auto)</label>
          <div className="relative">
            <DollarSign className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="number"
              value={formData.costo_piezas}
              disabled
              className={`${disabledInputClass} pl-9 font-mono`}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className={labelClass}>Total</label>
          <div className="relative">
            <DollarSign className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="number"
              value={formData.total_reparacion || ''}
              onChange={(e) => setFormData({ ...formData, total_reparacion: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              min={0}
              step={0.01}
              className={`${inputClass} pl-9 font-mono font-semibold`}
            />
          </div>
        </div>
      </div>

      {/* Resumen de costos */}
      <div className="rounded-xl border-2 border-dashed border-border p-4 bg-muted/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <DollarSign className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm font-medium text-foreground">Total a cobrar</span>
          </div>
          <span className="text-xl font-bold font-mono text-primary">
            {formatCurrency(formData.total_reparacion)}
          </span>
        </div>
      </div>
    </div>
  );
};

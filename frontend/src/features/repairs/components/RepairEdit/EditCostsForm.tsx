import React from 'react';
import { DollarSign } from 'lucide-react';
import type { FormData } from './RepairEdit.types';
import { disabledInputClass, labelClass } from './editStyles';

interface EditCostsFormProps {
  formData: FormData;
}

export const EditCostsForm: React.FC<EditCostsFormProps> = ({
  formData,
}) => {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className={labelClass}>Costo de piezas (auto)</label>
        <div className="relative">
          <DollarSign className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="number"
            value={formData.costo_piezas}
            disabled
            className={`${disabledInputClass} pl-9 font-mono`}
          />
        </div>
        <p className="text-xs text-muted-foreground">Se calcula automáticamente según los repuestos agregados</p>
      </div>
    </div>
  );
};

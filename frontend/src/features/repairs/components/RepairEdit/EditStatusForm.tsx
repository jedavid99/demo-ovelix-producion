import React from 'react';
import type { FormData } from './RepairEdit.types';
import { textareaClass, labelClass } from './editStyles';

interface EditStatusFormProps {
  formData: FormData;
  setFormData: (data: FormData | ((prev: FormData) => FormData)) => void;
}

export const EditStatusForm: React.FC<EditStatusFormProps> = ({
  formData,
  setFormData,
}) => {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className={labelClass}>Problema Reportado</label>
        <textarea
          value={formData.problema_reportado}
          onChange={(e) => setFormData({ ...formData, problema_reportado: e.target.value })}
          placeholder="Descripción del problema reportado por el cliente"
          rows={3}
          className={textareaClass}
        />
      </div>

      <div className="space-y-1.5">
        <label className={labelClass}>Diagnóstico Técnico</label>
        <textarea
          value={formData.diagnosis}
          onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
          placeholder="Diagnóstico técnico del equipo"
          rows={3}
          className={textareaClass}
        />
      </div>

      <div className="space-y-1.5">
        <label className={labelClass}>Reparación Realizada</label>
        <textarea
          value={formData.reparacion_realizada}
          onChange={(e) => setFormData({ ...formData, reparacion_realizada: e.target.value })}
          placeholder="Descripción de la reparación realizada"
          rows={3}
          className={textareaClass}
        />
      </div>
    </div>
  );
};

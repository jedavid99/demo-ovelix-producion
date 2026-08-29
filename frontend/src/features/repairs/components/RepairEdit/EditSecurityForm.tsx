import React from 'react';
import { Shield, Lock, Grid3X3, Fingerprint, AlertTriangle } from 'lucide-react';
import type { FormData, RepairData } from './RepairEdit.types';
import { inputClass, selectClass, textareaClass, labelClass, disabledInputClass } from './editStyles';

interface EditSecurityFormProps {
  formData: FormData;
  setFormData: (data: FormData | ((prev: FormData) => FormData)) => void;
  repairData: RepairData | null;
}

export const EditSecurityForm: React.FC<EditSecurityFormProps> = ({
  formData,
  setFormData,
  repairData,
}) => {
  const hasExistingSecurity = repairData?.tipo_seguridad && repairData.tipo_seguridad !== 'none';
  const isLocked = hasExistingSecurity && formData.pagado;

  return (
    <div className="space-y-4">
      {isLocked && (
        <div className="rounded-xl border-2 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                Seguridad bloqueada
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                La reparación ya tiene datos de seguridad registrados. No se pueden modificar desde aquí.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <label className={labelClass}>Tipo de Seguridad</label>
        <div className="relative">
          <Shield className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <select
            value={formData.tipo_seguridad}
            onChange={(e) => setFormData({ ...formData, tipo_seguridad: e.target.value })}
            disabled={isLocked}
            className={`${isLocked ? disabledInputClass : selectClass} pl-9`}
          >
            <option value="none">Ninguno</option>
            <option value="pin">PIN / Contraseña</option>
            <option value="pattern">Patrón</option>
            <option value="fingerprint">Huella</option>
          </select>
        </div>
      </div>

      {formData.tipo_seguridad === 'pin' && (
        <div className="space-y-1.5">
          <label className={labelClass}>PIN / Contraseña</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type={isLocked ? 'text' : 'password'}
              value={formData.pin_acceso}
              onChange={(e) => setFormData({ ...formData, pin_acceso: e.target.value })}
              placeholder="PIN o contraseña de acceso"
              readOnly={isLocked}
              className={`${isLocked ? disabledInputClass : inputClass} pl-9`}
            />
          </div>
        </div>
      )}

      {formData.tipo_seguridad === 'pattern' && (
        <>
          <div className="space-y-1.5">
            <label className={labelClass}>Puntos del Patrón</label>
            <div className="relative">
              <Grid3X3 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <textarea
                value={formData.patron_puntos}
                onChange={(e) => setFormData({ ...formData, patron_puntos: e.target.value })}
                placeholder='Ejemplo: "1,2,3,5,7,8,9"'
                rows={2}
                readOnly={isLocked}
                className={`${isLocked ? disabledInputClass : textareaClass} pl-9`}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelClass}>Secuencia del Patrón</label>
            <div className="relative">
              <Grid3X3 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <textarea
                value={formData.secuencia_patron}
                onChange={(e) => setFormData({ ...formData, secuencia_patron: e.target.value })}
                placeholder='Ejemplo: "1,2,3,4,5,6,7,8,9"'
                rows={2}
                readOnly={isLocked}
                className={`${isLocked ? disabledInputClass : textareaClass} pl-9`}
              />
            </div>
          </div>
        </>
      )}

      {formData.tipo_seguridad === 'fingerprint' && (
        <div className="rounded-xl border-2 border-border border-dashed p-4 text-center">
          <Fingerprint className="mx-auto h-6 w-6 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            La verificación de huella se realiza directamente en el dispositivo.
          </p>
        </div>
      )}
    </div>
  );
};

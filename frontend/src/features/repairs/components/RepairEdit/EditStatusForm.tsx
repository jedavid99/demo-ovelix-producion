import React from 'react';
import { AlertCircle, Search, Wrench, RefreshCw } from 'lucide-react';
import { ESTADOS_CONFIG } from '@/config/estadosReparacion.config';
import { usePermittedStates } from '@/hooks/usePermittedStates';
import type { FormData } from './RepairEdit.types';
import { textareaClass, labelClass } from './editStyles';

interface EditStatusFormProps {
  formData: FormData;
  setFormData: (data: FormData | ((prev: FormData) => FormData)) => void;
  repairId?: string;
}

export const EditStatusForm: React.FC<EditStatusFormProps> = ({
  formData,
  setFormData,
  repairId,
}) => {
  const { permitted, loading: loadingPermitted } = usePermittedStates(repairId || '');
  const currentConfig = ESTADOS_CONFIG[formData.estado];

  return (
    <div className="space-y-5">
      {/* Selector de estado */}
      {repairId && (
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-violet-100 dark:bg-violet-900/30">
              <RefreshCw className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
            </div>
            Estado actual
          </label>
          <p className="text-xs text-muted-foreground ml-8">Cambia el estado de la reparación</p>

          {loadingPermitted ? (
            <div className="h-10 rounded-lg bg-muted animate-pulse" />
          ) : (
            <div className="ml-8">
              <div className="flex items-center gap-2 mb-2">
                {currentConfig && (
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border"
                    style={{ backgroundColor: `${currentConfig.color}14`, borderColor: `${currentConfig.color}30`, color: currentConfig.color }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: currentConfig.color }} />
                    {currentConfig.label}
                  </span>
                )}
                {permitted.length === 0 && (
                  <span className="text-xs text-muted-foreground">Estado final — no se puede cambiar</span>
                )}
              </div>

              {permitted.length > 0 && (
                <select
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                  className="w-full max-w-xs rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {permitted.map((estado) => {
                    const config = ESTADOS_CONFIG[estado];
                    return (
                      <option key={estado} value={estado}>
                        {config?.label || estado}
                      </option>
                    );
                  })}
                </select>
              )}
            </div>
          )}
        </div>
      )}

      {/* Problema reportado */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100 dark:bg-amber-900/30">
            <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          </div>
          ¿Qué le pasa al equipo?
        </label>
        <p className="text-xs text-muted-foreground ml-8">Lo que el cliente reportó al traer el equipo</p>
        <textarea
          value={formData.problema_reportado}
          onChange={(e) => setFormData({ ...formData, problema_reportado: e.target.value })}
          placeholder="Ej: La pantalla no enciende, se traba al abrir apps, batería se descarga rápido..."
          rows={3}
          className={textareaClass}
        />
      </div>

      {/* Diagnóstico técnico */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-900/30">
            <Search className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          </div>
          Diagnóstico del técnico
        </label>
        <p className="text-xs text-muted-foreground ml-8">Qué encontró el técnico al revisar el equipo</p>
        <textarea
          value={formData.diagnosis}
          onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
          placeholder="Ej: Se detectó falla en la placa madre, el conector de carga está dañado..."
          rows={3}
          className={textareaClass}
        />
      </div>

      {/* Reparación realizada */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 dark:bg-emerald-900/30">
            <Wrench className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          ¿Qué se hizo?
        </label>
        <p className="text-xs text-muted-foreground ml-8">Descripción de la reparación realizada</p>
        <textarea
          value={formData.reparacion_realizada}
          onChange={(e) => setFormData({ ...formData, reparacion_realizada: e.target.value })}
          placeholder="Ej: Se reemplazó la pantalla, se limpió el conector de carga..."
          rows={3}
          className={textareaClass}
        />
      </div>
    </div>
  );
};

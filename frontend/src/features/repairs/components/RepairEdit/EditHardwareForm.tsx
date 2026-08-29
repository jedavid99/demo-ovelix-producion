import React, { useState } from 'react';
import { Cpu, X, Plus, CheckCircle } from 'lucide-react';
import type { FormData } from './RepairEdit.types';
import { inputClass, labelClass } from './editStyles';

interface EditHardwareFormProps {
  formData: FormData;
  setFormData: (data: FormData | ((prev: FormData) => FormData)) => void;
}

const COMMON_COMPONENTS = [
  'Pantalla táctil', 'Pantalla', 'Batería', 'Cámara frontal', 'Cámara trasera',
  'Altavoz', 'Micrófono', 'Conector carga', 'Botón power', 'Botón volumen',
  'WiFi', 'Bluetooth', 'GPS', 'NFC', 'Face ID', 'Touch ID',
  'Vibrador', 'Sensor proximidad', 'Sensor de luz', 'Auricular',
];

export const EditHardwareForm: React.FC<EditHardwareFormProps> = ({
  formData,
  setFormData,
}) => {
  const [newComponent, setNewComponent] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const components = formData.chequeo_hardware
    ? formData.chequeo_hardware.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  const addComponent = (name: string) => {
    const trimmed = name.trim();
    if (trimmed && !components.includes(trimmed)) {
      const updated = [...components, trimmed];
      setFormData({ ...formData, chequeo_hardware: updated.join(', ') });
    }
    setNewComponent('');
    setShowSuggestions(false);
  };

  const removeComponent = (index: number) => {
    const updated = components.filter((_, i) => i !== index);
    setFormData({ ...formData, chequeo_hardware: updated.join(', ') });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newComponent.trim()) {
      e.preventDefault();
      addComponent(newComponent);
    }
  };

  const filteredSuggestions = COMMON_COMPONENTS.filter(
    c => c.toLowerCase().includes(newComponent.toLowerCase()) && !components.includes(c)
  );

  return (
    <div className="space-y-3">
      <label className={labelClass}>Estado del Hardware</label>

      {/* Chips actuales */}
      {components.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {components.map((comp, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200"
            >
              <CheckCircle className="h-3.5 w-3.5" />
              {comp}
              <button
                type="button"
                onClick={() => removeComponent(idx)}
                className="ml-0.5 rounded-full p-0.5 hover:bg-emerald-200/50 dark:hover:bg-emerald-800/50"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Input para agregar */}
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Cpu className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={newComponent}
              onChange={(e) => {
                setNewComponent(e.target.value);
                setShowSuggestions(e.target.value.length > 0);
              }}
              onFocus={() => newComponent.length > 0 && setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              onKeyDown={handleKeyDown}
              placeholder="Ej: Pantalla táctil, Batería, WiFi..."
              className={`${inputClass} pl-9 pr-3`}
            />
          </div>
          <button
            type="button"
            onClick={() => newComponent.trim() && addComponent(newComponent)}
            disabled={!newComponent.trim()}
            className="flex h-10 items-center justify-center rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 px-3 text-primary transition-colors hover:border-primary/50 hover:bg-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Sugerencias */}
        {showSuggestions && filteredSuggestions.length > 0 && (
          <div className="absolute z-10 mt-1 w-full rounded-xl border-2 border-border bg-white shadow-lg dark:bg-gray-950 max-h-48 overflow-y-auto">
            {filteredSuggestions.slice(0, 8).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addComponent(suggestion);
                }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-left hover:bg-primary/5 transition-colors"
              >
                <Plus className="h-3.5 w-3.5 text-primary" />
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Agrega componentes uno por uno. Presiona Enter o el botón + para agregar.
      </p>
    </div>
  );
};

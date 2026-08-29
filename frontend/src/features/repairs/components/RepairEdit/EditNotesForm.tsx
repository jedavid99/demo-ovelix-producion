import React from 'react';
import { StickyNote } from 'lucide-react';
import type { FormData } from './RepairEdit.types';
import { textareaClass, labelClass } from './editStyles';

interface EditNotesFormProps {
  formData: FormData;
  setFormData: (data: FormData | ((prev: FormData) => FormData)) => void;
}

export const EditNotesForm: React.FC<EditNotesFormProps> = ({
  formData,
  setFormData,
}) => {
  return (
    <div className="space-y-1.5">
      <label className={labelClass}>Notas Adicionales</label>
      <div className="relative">
        <StickyNote className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <textarea
          value={formData.notas}
          onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
          placeholder="Notas adicionales sobre la reparación..."
          rows={4}
          className={`${textareaClass} pl-9`}
        />
      </div>
    </div>
  );
};

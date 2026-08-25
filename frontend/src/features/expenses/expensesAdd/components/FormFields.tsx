import { AlertCircle, Receipt, Tag, FileText } from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { categories } from '../constants';
import { getCategoryLabel } from '../../constants';
import type { ExpenseForm } from '../types';

interface FormFieldsProps {
  form: ExpenseForm;
  errors: Record<string, string>;
  onChange: (field: string, value: string) => void;
}

export function FormFields({ form, errors, onChange }: FormFieldsProps) {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-5 space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="title" className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Receipt size={12} />
          Descripción <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          value={form.title}
          onChange={(e) => onChange('title', e.target.value)}
          placeholder="Ej. Alquiler mensual, Compra de insumos..."
          className={`h-10 text-sm ${errors.title ? 'border-destructive' : ''}`}
        />
        {errors.title && (
          <p className="text-xs text-destructive flex items-center gap-1 mt-1">
            <AlertCircle size={12} /> {errors.title}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="category" className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Tag size={12} />
          Categoría <span className="text-destructive">*</span>
        </Label>
        <select
          id="category"
          value={form.category}
          onChange={(e) => onChange('category', e.target.value)}
          className={`w-full h-10 px-3 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${errors.category ? 'border-destructive' : ''}`}
        >
          <option value="">Seleccionar categoría</option>
          {categories.map((cat) => (
            <option key={cat.value} value={cat.value}>{cat.label}</option>
          ))}
        </select>
        {errors.category && (
          <p className="text-xs text-destructive flex items-center gap-1 mt-1">
            <AlertCircle size={12} /> {errors.category}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="notes" className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <FileText size={12} />
            Notas
          </Label>
          <textarea
            id="notes"
            value={form.notes}
            onChange={(e) => onChange('notes', e.target.value)}
            placeholder="Observaciones opcionales..."
            rows={2}
            className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="receiptNumber" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Nro. comprobante
          </Label>
          <Input
            id="receiptNumber"
            value={form.receiptNumber}
            onChange={(e) => onChange('receiptNumber', e.target.value)}
            placeholder="Opcional"
            className="h-10 text-sm"
          />
        </div>
      </div>
    </div>
  );
}

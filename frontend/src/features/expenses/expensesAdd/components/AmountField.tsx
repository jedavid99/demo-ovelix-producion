import { AlertCircle } from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

interface AmountFieldProps {
  form: { amount: string; date: string };
  errors: Record<string, string>;
  onChange: (field: string, value: string) => void;
}

export function AmountField({ form, errors, onChange }: AmountFieldProps) {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-5">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="amount" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Monto del gasto
          </Label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground/40">$</span>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={form.amount}
              onChange={(e) => onChange('amount', e.target.value)}
              placeholder="0,00"
              autoFocus
              className={`h-14 pl-14 pr-0 text-3xl font-bold tracking-tight bg-transparent border-0 border-b-2 rounded-none focus-visible:ring-0 focus-visible:border-primary transition-colors placeholder:text-muted-foreground/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                errors.amount ? 'border-destructive' : 'border-border/60'
              }`}
            />
          </div>
          {errors.amount && (
            <p className="text-xs text-destructive flex items-center gap-1 mt-1">
              <AlertCircle size={12} /> {errors.amount}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="date" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Fecha
          </Label>
          <Input
            id="date"
            type="date"
            value={form.date}
            onChange={(e) => onChange('date', e.target.value)}
            className={`h-10 text-sm ${errors.date ? 'border-destructive' : ''}`}
          />
          {errors.date && (
            <p className="text-xs text-destructive flex items-center gap-1 mt-1">
              <AlertCircle size={12} /> {errors.date}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

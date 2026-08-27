import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/shared/components/ui/dialog';
import type { RepairCost, RepairCostForm, TaxRate } from '../../types/repairCosts.types';
import { CostFormFields } from './CostFormFields';

interface CostFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: RepairCost | null;
  categories: string[];
  taxRates: TaxRate[];
  submitting: boolean;
  onSubmit: (values: RepairCostForm) => Promise<void>;
}

export function CostFormDialog({
  open,
  onOpenChange,
  initial,
  categories,
  taxRates,
  submitting,
  onSubmit,
}: CostFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0">
        <div className="h-1 w-full bg-gradient-to-r from-primary to-violet-500" />
        <div className="px-6 pb-6 pt-2">
          <DialogHeader className="mb-5">
            <div className="flex items-center gap-3">
              <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-primary text-sm font-bold">{initial ? 'E' : '+'}</span>
              </div>
              <div>
                <DialogTitle className="text-base">
                  {initial ? 'Editar costo de reparación' : 'Nuevo costo de reparación'}
                </DialogTitle>
                <DialogDescription className="text-xs mt-0.5">
                  Definí la solución, el precio que pagás y los equipos que abarca.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <CostFormFields
            key={initial?.id ?? 'create'}
            initial={initial}
            categories={categories}
            taxRates={taxRates}
            submitting={submitting}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

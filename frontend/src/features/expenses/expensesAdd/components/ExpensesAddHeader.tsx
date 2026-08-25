import { ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface ExpensesAddHeaderProps {
  onCancel: () => void;
}

export function ExpensesAddHeader({ onCancel }: ExpensesAddHeaderProps) {
  return (
    <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
        <Button variant="ghost" size="icon-sm" onClick={onCancel}
          className="h-8 w-8 text-muted-foreground hover:text-foreground">
          <ArrowLeft size={18} />
        </Button>
        <div>
          <h1 className="text-sm font-semibold text-foreground leading-tight">Nuevo gasto</h1>
          <p className="text-xs text-muted-foreground">Registrar una transacción</p>
        </div>
      </div>
    </div>
  );
}

import { Loader2, Check } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface FormActionsProps {
  isLoading: boolean;
  onCancel: () => void;
}

export function FormActions({ isLoading, onCancel }: FormActionsProps) {
  return (
    <div className="flex items-center justify-end gap-3 pt-2">
      <Button variant="ghost" onClick={onCancel} disabled={isLoading}
        className="text-muted-foreground hover:text-foreground h-10 px-4">
        Cancelar
      </Button>
      <Button type="submit" disabled={isLoading}
        className="h-10 px-6 font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
        {isLoading ? (
          <>
            <Loader2 size={16} className="mr-2 animate-spin" />
            Guardando...
          </>
        ) : (
          <>
            <Check size={16} className="mr-2" />
            Guardar gasto
          </>
        )}
      </Button>
    </div>
  );
}

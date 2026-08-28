import { FileText } from 'lucide-react';
import { DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';

export function ModalHeader() {
  return (
    <DialogHeader className="px-6 pt-4 pb-3">
      <DialogTitle className="flex items-center gap-3">
        <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <FileText className="h-4 w-4 text-primary" />
        </div>
        <div className="text-left">
          <span className="text-sm font-semibold">Enviar orden de servicio</span>
          <p className="text-xs font-normal text-muted-foreground mt-0.5">
            Selecciona la orden que deseas enviar por WhatsApp
          </p>
        </div>
      </DialogTitle>
    </DialogHeader>
  );
}

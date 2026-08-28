import { FileText } from 'lucide-react';
import { DialogFooter } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';

interface ModalFooterProps {
  hasSelection: boolean;
  onCancel: () => void;
  onSend: () => void;
}

export function ModalFooter({ hasSelection, onCancel, onSend }: ModalFooterProps) {
  return (
    <DialogFooter className="px-6 py-3 border-t bg-muted/20">
      <div className="flex items-center justify-between w-full gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel} className="h-8 text-xs">Cancelar</Button>
        <Button size="sm" onClick={onSend} disabled={!hasSelection} className="h-8 text-xs gap-1.5 shadow-sm">
          <FileText className="h-3.5 w-3.5" /> Enviar orden
        </Button>
      </div>
    </DialogFooter>
  );
}

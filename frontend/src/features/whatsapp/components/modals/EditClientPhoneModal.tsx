import { useEffect, useState } from 'react';
import { Phone, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { toast } from '@/shared/components/ui/use-toast';
import { useClientMutations } from '@/hooks/useClients';
import type { Contact } from '../../whatsapp.types';

interface EditClientPhoneModalProps {
  open: boolean;
  onClose: () => void;
  contact: Contact | null;
  onUpdated: (contact: Contact, newPhone: string) => void;
}

function stripPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  // remove leading 54 / 549 if present for display
  if (digits.startsWith('549')) return digits.slice(3);
  if (digits.startsWith('54')) return digits.slice(2);
  if (digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function EditClientPhoneModal({ open, onClose, contact, onUpdated }: EditClientPhoneModalProps) {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { updateClient, loading } = useClientMutations();

  useEffect(() => {
    if (open && contact) {
      setPhone(stripPhone(contact.phone || ''));
      setError(null);
    }
  }, [open, contact]);

  const handleSave = async () => {
    if (!contact) return;
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 10) {
      setError('Ingresá al menos 10 dígitos (con código de área, sin 0 ni 15)');
      return;
    }
    setError(null);
    const result = await updateClient(contact.id, { telefono: cleaned } as any);
    if (result) {
      toast({ title: 'Teléfono actualizado', description: `Nuevo número: ${cleaned}` });
      onUpdated(contact, cleaned);
      onClose();
    } else {
      setError('No se pudo actualizar. Verificá el formato.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-primary to-violet-500" />
        <DialogHeader className="px-6 pt-4 pb-3">
          <DialogTitle className="flex items-center gap-2.5 text-[15px] font-bold">
            <span className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center"><Phone className="w-3.5 h-3.5 text-primary" /></span>
            Editar teléfono — {contact?.name || 'Cliente'}
          </DialogTitle>
          <DialogDescription className="text-xs">Actualizá el número que usa WhatsApp para este cliente.</DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-4 space-y-3">
          <div className="space-y-2">
            <Label className="text-xs">Teléfono *</Label>
            <div className="flex gap-2">
              <span className="h-9 px-3 rounded-lg border bg-muted flex items-center text-sm font-medium shrink-0">+54</span>
              <div className="relative flex-1">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} placeholder="11 1234 5678" inputMode="tel" className="pl-9 h-9 text-sm" />
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground">Con código de área, sin 0 ni 15 · Ej: 11 12345678</p>
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>

          <div className="rounded-lg bg-muted/30 border px-3 py-2 text-xs text-muted-foreground">
            Actual: <span className="font-mono font-medium text-foreground">{contact?.phone || '—'}</span>
          </div>
        </div>

        <div className="px-6 py-3 border-t bg-muted/20 flex justify-end gap-2">
          <Button variant="outline" size="sm" className="h-8" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button size="sm" className="h-8 gap-1.5" onClick={handleSave} disabled={loading}>
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            Guardar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

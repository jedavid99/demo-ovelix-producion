import React, { useState } from 'react';
import { Search, User, Building2, X, MessageCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/shared/components/ui/dialog';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Badge } from '@/shared/components/ui/badge';
import type { Contact } from '../../whatsapp.types';

interface NewChatModalProps {
  open: boolean;
  onClose: () => void;
  onSelectContact: (contact: Contact) => void;
  availableContacts: Contact[];
}

export const NewChatModal: React.FC<NewChatModalProps> = ({
  open,
  onClose,
  onSelectContact,
  availableContacts,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredContacts = availableContacts.filter(
    (contact) =>
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.phone.includes(searchTerm)
  );

  const clearSearch = () => setSearchTerm('');

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] p-0 gap-0 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-primary to-violet-500" />
        <DialogHeader className="px-6 pt-4 pb-3">
          <DialogTitle className="flex items-center gap-3">
            <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <MessageCircle className="h-4 w-4 text-primary" />
            </div>
            <div className="text-left">
              <span className="text-sm font-semibold">Nuevo chat</span>
              <p className="text-xs font-normal text-muted-foreground mt-0.5">
                Selecciona un cliente para comenzar
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pb-6 space-y-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar por nombre o teléfono..."
              aria-label="Buscar por nombre o teléfono"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-8 pl-8 pr-8 rounded-lg border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/60"
            />
            {searchTerm && (
              <button onClick={clearSearch} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{filteredContacts.length} {filteredContacts.length === 1 ? 'cliente' : 'clientes'}</span>
            {searchTerm && filteredContacts.length === 0 && <span className="text-destructive">Sin resultados</span>}
          </div>

          <ScrollArea className="h-64 pr-2 -mr-2">
            {filteredContacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center mb-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-foreground">
                  {searchTerm ? 'No se encontraron clientes' : 'No hay clientes disponibles'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {searchTerm ? 'Intenta con otra búsqueda' : 'Agrega clientes al sistema primero'}
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredContacts.map((contact) => (
                  <button
                    key={contact.id}
                    onClick={() => { onSelectContact(contact); onClose(); }}
                    className="w-full p-2.5 flex items-center gap-3 rounded-xl border border-transparent hover:bg-muted/40 hover:border-border/50 text-left transition-colors group"
                  >
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                        {contact.type === 'client' ? <User className="h-4 w-4" /> : <Building2 className="h-4 w-4" />}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-medium text-xs truncate">{contact.name}</p>
                        <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 shrink-0">
                          {contact.type === 'client' ? 'Cliente' : 'Proveedor'}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">{contact.phone}</p>
                    </div>
                    <MessageCircle className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        <DialogFooter className="px-6 py-3 border-t bg-muted/20">
          <Button variant="ghost" size="sm" onClick={onClose} className="w-full h-8 text-xs">Cancelar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

import { X, Filter, ArrowLeft, Pencil, Phone } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar';
import { cn } from '@/shared/lib/utils';
import { getStatusColor, getStatusText } from './chat.utils';
import type { Contact } from '../../whatsapp.types';

interface ChatHeaderProps {
  selectedContact: Contact;
  onBack?: () => void;
  contactStatus: 'online' | 'offline' | 'last_seen';
  lastSeen?: Date;
  filterDate: Date | null;
  filterKeyword: string;
  showFilterPanel: boolean;
  onToggleFilter: () => void;
  onClearFilters?: () => void;
  onEditPhone?: () => void;
}

export const ChatHeader = ({
  selectedContact,
  onBack,
  contactStatus,
  lastSeen,
  filterDate,
  filterKeyword,
  showFilterPanel,
  onToggleFilter,
  onClearFilters,
  onEditPhone,
}: ChatHeaderProps) => (
  <div className="px-3 py-2.5 border-b bg-card/80 backdrop-blur-sm flex items-center gap-3">
    {onBack && (
      <Button
        size="sm"
        variant="ghost"
        className="lg:hidden h-7 w-7 p-0 shrink-0"
        onClick={onBack}
        aria-label="Volver a la lista de chats"
      >
        <ArrowLeft className="h-4 w-4" />
      </Button>
    )}
    <Avatar className="h-8 w-8 shrink-0">
      <AvatarImage src={selectedContact.avatar} />
      <AvatarFallback className="bg-muted text-muted-foreground text-xs font-medium">
        {selectedContact.name.charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
    <div className="flex-1 min-w-0">
      <h3 className="text-xs font-semibold tracking-tight truncate text-foreground">
        {selectedContact.name}
      </h3>
      <div className="flex items-center gap-1.5">
        <span className={cn("inline-block h-1.5 w-1.5 rounded-full", getStatusColor(contactStatus))} />
        <p className="text-[11px] text-muted-foreground truncate">{getStatusText(contactStatus, lastSeen)}</p>
      </div>
      <div className="flex items-center gap-1 mt-0.5">
        <Phone className="h-3 w-3 text-muted-foreground" />
        <span className="text-[11px] font-mono text-muted-foreground truncate">{selectedContact.phone}</span>
        {onEditPhone && (
          <button onClick={onEditPhone} className="h-5 w-5 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground" title="Editar teléfono">
            <Pencil className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
    <div className="flex items-center gap-1">
      {(filterDate || filterKeyword) && onClearFilters && (
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={onClearFilters}
          title="Limpiar filtros"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      )}
      <Button
        size="sm"
        variant="ghost"
        className={cn(
          "h-7 w-7 p-0",
          (filterDate || filterKeyword) && "bg-muted",
        )}
        title="Filtrar mensajes"
        onClick={onToggleFilter}
      >
        <Filter className="h-3.5 w-3.5" />
      </Button>
      {onEditPhone && (
        <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="Editar teléfono" onClick={onEditPhone}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  </div>
);

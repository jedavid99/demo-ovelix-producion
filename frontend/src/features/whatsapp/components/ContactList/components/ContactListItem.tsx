import { User, Building2, Clock, Archive, ArchiveRestore, Trash2 } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { cn } from '@/shared/lib/utils';
import type { Contact } from '../../../whatsapp.types';

interface ContactListItemProps {
  contact: Contact;
  isSelected: boolean;
  unread?: number;
  isArchived?: boolean;
  formatLastInteraction: (date?: Date) => string;
  onSelect: () => void;
  onArchive?: () => void;
  onUnarchive?: () => void;
  onDelete?: () => void;
}

export function ContactListItem({
  contact, isSelected, unread = 0, isArchived = false,
  formatLastInteraction, onSelect, onArchive, onUnarchive, onDelete,
}: ContactListItemProps) {
  return (
    <div className="relative group">
      <button onClick={onSelect}
        className={cn(
          "w-full p-2.5 rounded-xl flex items-center gap-3 text-left transition-colors border",
          isSelected
            ? "bg-muted border-primary/20 shadow-sm"
            : "bg-transparent border-transparent hover:bg-muted/40",
        )}
      >
        <div className="relative flex-shrink-0">
          <Avatar className="h-9 w-9">
            <AvatarImage src={contact.avatar} />
            <AvatarFallback className="bg-muted text-muted-foreground text-xs">
              {contact.type === 'client' ? <User className="h-4 w-4" /> : <Building2 className="h-4 w-4" />}
            </AvatarFallback>
          </Avatar>
          {isArchived && (
            <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 bg-primary rounded-full border-2 border-card flex items-center justify-center">
              <ArchiveRestore className="h-2 w-2 text-primary-foreground" />
            </div>
          )}
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground ring-2 ring-card">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-xs truncate text-foreground">
              {contact.name}
            </span>
            {contact.lastInteraction && (
              <span className="text-[10px] flex items-center gap-1 flex-shrink-0 text-muted-foreground">
                <Clock className="h-2.5 w-2.5" />
                {formatLastInteraction(contact.lastInteraction)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[11px] truncate text-muted-foreground">
              {contact.phone}
            </span>
            <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 font-medium shrink-0">
              {contact.type === 'client' ? 'Cliente' : 'Proveedor'}
            </Badge>
          </div>
        </div>

        {isSelected && <div className="w-1 h-6 rounded-full bg-primary flex-shrink-0" />}
      </button>

      <div className="absolute right-1.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-0.5 bg-card border rounded-md shadow-sm p-0.5">
          {onArchive && (
            <Button size="sm" variant="ghost" className="h-6 w-6 p-0"
              onClick={(e) => { e.stopPropagation(); onArchive(); }} title="Archivar">
              <Archive className="h-3 w-3" />
            </Button>
          )}
          {onUnarchive && (
            <Button size="sm" variant="ghost" className="h-6 w-6 p-0"
              onClick={(e) => { e.stopPropagation(); onUnarchive(); }} title="Desarchivar">
              <ArchiveRestore className="h-3 w-3" />
            </Button>
          )}
          {onDelete && (
            <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={(e) => { e.stopPropagation(); onDelete(); }} title="Eliminar">
              <Trash2 className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

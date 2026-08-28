import { Search, Plus, X, Archive, ArchiveRestore, MessageCircle } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';

interface ContactListHeaderProps {
  showArchived: boolean;
  archivedCount: number;
  filteredCount: number;
  searchTerm: string;
  isFocused: boolean;
  onSearchChange: (term: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onClearSearch: () => void;
  onNewChat: () => void;
  onToggleArchived?: () => void;
}

export function ContactListHeader({
  showArchived, archivedCount, filteredCount, searchTerm,
  onSearchChange, onFocus, onBlur, onClearSearch, onNewChat, onToggleArchived,
}: ContactListHeaderProps) {
  return (
    <div className="p-3 border-b bg-card/80 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-md bg-primary/10 flex items-center justify-center">
            <MessageCircle className="h-3.5 w-3.5 text-primary" />
          </div>
          <h2 className="text-[13px] font-semibold tracking-tight text-foreground">
            {showArchived ? 'Archivados' : 'Chats'}
          </h2>
          <Badge variant="secondary" className="h-5 text-[10px] px-1.5 rounded-full border-0">
            {showArchived ? archivedCount : filteredCount}
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          {onToggleArchived && archivedCount > 0 && (
            <Button size="sm" onClick={onToggleArchived} variant="ghost"
              className="h-7 w-7 p-0 opacity-60 hover:opacity-100"
              title={showArchived ? 'Ver chats activos' : 'Ver chats archivados'}
            >
              {showArchived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
            </Button>
          )}
          <Button size="sm" onClick={onNewChat}
            className="h-7 w-7 p-0 rounded-md shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          placeholder="Buscar contacto..."
          aria-label="Buscar contacto"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          onFocus={onFocus} onBlur={onBlur}
          className="w-full h-8 pl-8 pr-8 rounded-lg border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/60"
        />
        {searchTerm && (
          <button onClick={onClearSearch}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

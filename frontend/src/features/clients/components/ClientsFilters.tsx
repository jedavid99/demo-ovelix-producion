import { Search, X } from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import type { StatusFilter } from '../types/clients.types';

interface ClientsFiltersProps {
  query: string;
  onSearch: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusFilter: (f: StatusFilter) => void;
  totalFiltered: number;
}

export const ClientsFilters = ({ query, onSearch, statusFilter, onStatusFilter, totalFiltered }: ClientsFiltersProps) => {
  const hasActive = query.trim().length > 0 || statusFilter !== 'all';
  return (
    <div className="rounded-xl border bg-muted/30 px-3 py-2 flex flex-wrap items-center gap-2">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
        <Input placeholder="Buscar por nombre, DNI o teléfono…" value={query} onChange={e => onSearch(e.target.value)} className="h-8 pl-8 pr-8 bg-background text-xs" aria-label="Buscar clientes" />
        {query && (
          <button onClick={() => onSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-muted" aria-label="Limpiar búsqueda">
            <X size={12} />
          </button>
        )}
      </div>

      <div className="flex items-center gap-1 p-1 rounded-lg bg-background border">
        {(['all', 'activo', 'inactivo'] as StatusFilter[]).map(f => {
          const active = statusFilter === f;
          const label = f === 'all' ? 'Todos' : f === 'activo' ? 'Activos' : 'Inactivos';
          return (
            <button
              key={f}
              onClick={() => onStatusFilter(f)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${active ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <span className="text-xs text-muted-foreground hidden sm:inline">{totalFiltered} {totalFiltered === 1 ? 'ficha' : 'fichas'}</span>
      {hasActive && (
        <Button variant="ghost" size="sm" className="h-8 text-xs ml-auto sm:ml-0" onClick={() => { onSearch(''); onStatusFilter('all'); }}>
          Limpiar
        </Button>
      )}
    </div>
  );
};

import { useEffect, useRef, useState } from 'react';
import { Filter, Search, ChevronDown, X } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { STATUS_FILTERS } from './RepairList.types';
import { ESTADOS_CONFIG, ESTADOS_FASES } from '@/config/estadosReparacion.config';

interface RepairListFiltersProps {
  filterStatus: string;
  onFilterStatusChange: (status: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  totalFiltered?: number;
}

export const RepairListFilters: React.FC<RepairListFiltersProps> = ({ filterStatus, onFilterStatusChange, searchQuery, onSearchChange, totalFiltered }) => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  const filteredStatuses = STATUS_FILTERS.filter((s) => {
    if (s === 'all') return true;
    const c = ESTADOS_CONFIG[s];
    return c?.label.toLowerCase().includes(q.toLowerCase());
  });

  const grouped = ESTADOS_FASES.reduce((acc, fase) => {
    acc[fase] = filteredStatuses.filter((s) => s !== 'all' && ESTADOS_CONFIG[s]?.fase === fase);
    return acc;
  }, {} as Record<string, string[]>);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) { setOpen(false); setQ(''); }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const activeLabel = filterStatus === 'all' ? 'Todos los estados' : ESTADOS_CONFIG[filterStatus]?.label || filterStatus;
  const hasActive = filterStatus !== 'all' || !!searchQuery;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/30 px-3 py-2">
        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 h-8 px-3 rounded-lg border bg-background text-xs hover:bg-accent transition-colors"
          >
            <Filter size={14} className="text-muted-foreground" />
            <span className="truncate max-w-[160px]">{activeLabel}</span>
            <ChevronDown size={14} className={`text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (
            <div className="absolute top-full left-0 mt-2 w-80 bg-background border rounded-xl shadow-lg z-50 max-h-[380px] overflow-auto">
              <div className="p-2 border-b sticky top-0 bg-background">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={12} />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar estado..." className="w-full pl-7 pr-3 py-1.5 rounded-md border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
              </div>
              <button onClick={() => { onFilterStatusChange('all'); setOpen(false); setQ(''); }} className={`w-full px-3 py-2 text-left text-xs hover:bg-accent border-b ${filterStatus === 'all' ? 'bg-accent font-medium' : ''}`}>Todos los estados</button>
              {ESTADOS_FASES.map((fase) => {
                const list = grouped[fase];
                if (!list?.length) return null;
                return (
                  <div key={fase}>
                    <div className="px-3 py-1 text-[11px] font-semibold text-muted-foreground bg-muted/50 sticky top-[41px]">{fase}</div>
                    {list.map((s) => (
                      <button key={s} onClick={() => { onFilterStatusChange(s); setOpen(false); setQ(''); }} className={`w-full px-3 py-1.5 text-left text-xs hover:bg-accent flex items-center gap-2 ${filterStatus === s ? 'bg-accent font-medium' : ''}`}>
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ESTADOS_CONFIG[s]?.color }} />
                        {ESTADOS_CONFIG[s]?.label}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
          <input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Orden, cliente o DNI…"
            aria-label="Buscar"
            className="w-full h-8 pl-8 pr-8 rounded-lg border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {searchQuery && (
            <button onClick={() => onSearchChange('')} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-muted">
              <X size={12} />
            </button>
          )}
        </div>

        {typeof totalFiltered === 'number' && (
          <span className="text-xs text-muted-foreground hidden sm:inline">{totalFiltered} resultados</span>
        )}

        {hasActive && (
          <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => { onFilterStatusChange('all'); onSearchChange(''); }}>
            Limpiar
          </Button>
        )}
      </div>

      {hasActive && (
        <div className="flex flex-wrap gap-1.5">
          {filterStatus !== 'all' && (
            <Badge variant="secondary" className="text-xs gap-1 pr-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ESTADOS_CONFIG[filterStatus]?.color }} />
              {activeLabel}
              <button onClick={() => onFilterStatusChange('all')} className="ml-1 rounded p-0.5 hover:bg-black/10"><X size={12} /></button>
            </Badge>
          )}
          {searchQuery && (
            <Badge variant="secondary" className="text-xs gap-1 pr-1">
              “{searchQuery}”
              <button onClick={() => onSearchChange('')} className="ml-1 rounded p-0.5 hover:bg-black/10"><X size={12} /></button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};

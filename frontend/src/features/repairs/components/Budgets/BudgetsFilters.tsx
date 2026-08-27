import React from 'react';
import { Search, X, Filter } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { STATUS_FILTERS } from './Budgets.types';

interface BudgetsFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: string;
  onStatusFilterChange: (filter: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export const BudgetsFilters: React.FC<BudgetsFiltersProps> = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onClearFilters,
  hasActiveFilters,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/30 px-3 py-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por cliente, dispositivo o ID..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-8 pl-8 pr-8 rounded-lg border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" />
          {STATUS_FILTERS.map((status) => (
            <Badge
              key={status}
              variant={statusFilter === status ? 'default' : 'outline'}
              className="cursor-pointer transition-colors hover:bg-primary/10 text-xs"
              onClick={() => onStatusFilterChange(status)}
            >
              {status === 'all' ? 'Todos' : status}
            </Badge>
          ))}
        </div>

        <span className="text-xs text-muted-foreground hidden sm:inline">
          resultados
        </span>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs"
            onClick={onClearFilters}
          >
            <X className="h-3.5 w-3.5 mr-1" />
            Limpiar
          </Button>
        )}
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap gap-1.5">
          {statusFilter !== 'all' && (
            <Badge variant="secondary" className="text-xs gap-1 pr-1">
              <span className="inline-block h-2 w-2 rounded-full bg-primary" />
              {statusFilter}
              <button
                onClick={() => onStatusFilterChange('all')}
                className="ml-0.5 rounded-full hover:bg-muted p-0.5"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </Badge>
          )}
          {searchQuery && (
            <Badge variant="secondary" className="text-xs gap-1 pr-1">
              "{searchQuery}"
              <button
                onClick={() => onSearchChange('')}
                className="ml-0.5 rounded-full hover:bg-muted p-0.5"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};

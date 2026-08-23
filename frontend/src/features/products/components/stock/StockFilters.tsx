import { Search, ChevronDown, Filter, X } from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';

interface StockFiltersProps {
  searchTerm: string;
  activeCategory: string;
  activeStatus: string;
  categories: string[];
  onSearchChange: (v: string) => void;
  onCategoryChange: (v: string) => void;
  onStatusChange: (v: string) => void;
  onClear: () => void;
}

export const StockFilters = ({ searchTerm, activeCategory, activeStatus, categories, onSearchChange, onCategoryChange, onStatusChange, onClear }: StockFiltersProps) => {
  const hasFilters = activeCategory !== 'all' || activeStatus !== 'all' || searchTerm;

  return (
    <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
      <div className="relative flex-1 min-w-[200px] max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={15} />
        <Input
          placeholder="Buscar por nombre o código..."
          aria-label="Buscar por nombre o código"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 h-9 bg-background border-border/60 text-sm"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap items-center gap-1 bg-muted/40 rounded-lg p-0.5 border border-border/30">
          <Badge
            variant={activeCategory === 'all' ? 'default' : 'outline'}
            className="cursor-pointer hover:bg-primary/15 transition-all duration-150 text-[11px] font-medium px-2.5"
            onClick={() => onCategoryChange('all')}
          >
            Todos
          </Badge>
          {categories.map((cat) => (
            <Badge
              key={cat}
              variant={activeCategory === cat ? 'default' : 'outline'}
              className="cursor-pointer hover:bg-primary/15 transition-all duration-150 text-[11px] font-medium px-2.5"
              onClick={() => onCategoryChange(cat)}
            >
              {cat}
            </Badge>
          ))}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs border-border/60"
            >
              <Filter size={13} /> Estado <ChevronDown size={13} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem
              onClick={() => onStatusChange('all')}
              className={`text-xs cursor-pointer ${activeStatus === 'all' ? 'bg-primary/10 font-medium' : ''}`}
            >
              Todos
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onStatusChange('activo')}
              className={`text-xs cursor-pointer ${activeStatus === 'activo' ? 'bg-primary/10 font-medium' : ''}`}
            >
              Activos
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onStatusChange('inactivo')}
              className={`text-xs cursor-pointer ${activeStatus === 'inactivo' ? 'bg-primary/10 font-medium' : ''}`}
            >
              Inactivos
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
            onClick={onClear}
          >
            <X size={13} className="mr-1" /> Limpiar
          </Button>
        )}
      </div>
    </div>
  );
};

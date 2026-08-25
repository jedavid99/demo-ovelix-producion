import { Search, Download } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { STATUS_FILTERS } from '../constants';

interface OrderFiltersProps {
  searchQuery: string;
  selectedStatus: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: string) => void;
  onExport: () => void;
}

export function OrderFilters({ searchQuery, selectedStatus, onSearchChange, onStatusChange, onExport }: OrderFiltersProps) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardContent className="p-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={13} />
            <input
              placeholder="Buscar por número o proveedor..."
              value={searchQuery}
              onChange={e => onSearchChange(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {STATUS_FILTERS.map(status => (
              <Badge
                key={status}
                variant={selectedStatus === status ? 'default' : 'outline'}
                className="cursor-pointer hover:opacity-80 transition-opacity text-[10px] font-medium px-2.5 py-0.5"
                onClick={() => onStatusChange(status)}
              >
                {status}
              </Badge>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={onExport} className="h-8 gap-1.5 text-xs font-medium shrink-0">
            <Download size={12} /> Exportar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

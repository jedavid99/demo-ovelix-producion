import { Search, X } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'

interface CategoriesFiltersProps {
  searchTerm: string
  hasActiveFilters: boolean
  onSearchChange: (val: string) => void
  onClearFilters: () => void
}

function CategoriesFilters({
  searchTerm, hasActiveFilters, onSearchChange, onClearFilters,
}: CategoriesFiltersProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
        <input
          type="text"
          placeholder="Buscar categoría..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border/60 bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all placeholder:text-muted-foreground/50"
        />
      </div>
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          className="h-9 px-3 text-xs text-muted-foreground hover:text-foreground"
          onClick={onClearFilters}
        >
          <X size={14} className="mr-1" />
          Limpiar
        </Button>
      )}
    </div>
  )
}

export default CategoriesFilters

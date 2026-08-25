import { Search, X, SlidersHorizontal } from 'lucide-react'

interface InventoryFiltersProps {
  search: string
  onSearchChange: (v: string) => void
  modelos: string[]
  filterModelo: string
  onModeloChange: (v: string) => void
  filterEstado: string
  onEstadoChange: (v: string) => void
}

export function InventoryFilters({
  search, onSearchChange,
  modelos, filterModelo, onModeloChange,
  filterEstado, onEstadoChange,
}: InventoryFiltersProps) {
  const hasFilters = search || filterModelo || filterEstado

  return (
    <div className="flex items-center gap-2 px-3 py-2 border-b border-border/60">
      <SlidersHorizontal size={14} className="text-muted-foreground shrink-0" />

      <div className="relative flex-1 max-w-[240px]">
        <Search size={13} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Buscar por nombre, código o modelo..."
          className="w-full h-7 pl-7 pr-2 text-xs bg-muted/40 border border-border/60 rounded-md focus:outline-none focus:ring-1 focus:ring-primary/30"
        />
      </div>

      <select
        value={filterModelo}
        onChange={e => onModeloChange(e.target.value)}
        className="h-7 px-2 text-xs bg-muted/40 border border-border/60 rounded-md focus:outline-none"
      >
        <option value="">Todos los modelos</option>
        {modelos.map(m => <option key={m} value={m}>{m}</option>)}
      </select>

      <select
        value={filterEstado}
        onChange={e => onEstadoChange(e.target.value)}
        className="h-7 px-2 text-xs bg-muted/40 border border-border/60 rounded-md focus:outline-none"
      >
        <option value="">Todos</option>
        <option value="con_stock">Con stock</option>
        <option value="sin_stock">Sin stock</option>
      </select>

      {hasFilters && (
        <button
          onClick={() => { onSearchChange(''); onModeloChange(''); onEstadoChange('') }}
          className="flex items-center gap-1 h-7 px-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <X size={12} />
          Limpiar
        </button>
      )}
    </div>
  )
}

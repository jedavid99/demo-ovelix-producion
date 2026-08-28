import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export function SearchBar({ value, onChange, onClear }: SearchBarProps) {
  return (
    <div className="relative">
      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
      <input
        type="text"
        placeholder="Buscar por número, cliente o dispositivo..."
        aria-label="Buscar por número, cliente o dispositivo"
        value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full h-8 pl-8 pr-8 rounded-lg border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/60"
      />
      {value && (
        <button onClick={onClear} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Label } from '@/shared/components/ui/label';
import { providersApi, type Provider } from '@/services/providersService';

interface ProviderSelectProps {
  value: string;
  onChange: (id: string) => void;
}

export function ProviderSelect({ value, onChange }: ProviderSelectProps) {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    providersApi.list()
      .then(setProviders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-1">
        <Label className="text-[10px] font-bold">Proveedor</Label>
        <div className="flex items-center gap-1.5 h-8 text-xs text-muted-foreground">
          <Loader2 size={12} className="animate-spin" /> Cargando...
        </div>
      </div>
    );
  }

  if (providers.length === 0) {
    return null;
  }

  return (
    <div className="space-y-1">
      <Label htmlFor="proveedor" className="text-[10px] font-bold">Proveedor</Label>
      <select
        id="proveedor"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full h-8 px-2.5 rounded-lg border border-input bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
      >
        <option value="">Sin proveedor</option>
        {providers.map(p => (
          <option key={p.id} value={p.id}>{p.nombre}{p.ciudad ? ` (${p.ciudad})` : ''}</option>
        ))}
      </select>
    </div>
  );
}

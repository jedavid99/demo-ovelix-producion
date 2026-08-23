import { useState, useEffect } from 'react';
import { API_BASE } from '@/services/api';
import type { TaxRate } from '@/features/settings/types/settings.types';

const DEFAULT_RATES: TaxRate[] = [10, 20, 30, 50].map((pct, i) => ({
  id: `default-${i}`,
  empresa_id: '',
  nombre: `${pct}%`,
  porcentaje: pct,
  activo: true,
  created_at: '',
  updated_at: '',
}));

export function useTaxRates() {
  const [taxRates, setTaxRates] = useState<TaxRate[]>(DEFAULT_RATES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = localStorage.getItem('access_token');
        const res = await fetch(`${API_BASE}/settings/tax-rates`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const envelope = await res.json();
        const data = envelope?.data ?? envelope;
        if (active && Array.isArray(data) && data.length > 0) {
          setTaxRates(data.filter((r: any) => r.activo));
        }
      } catch (e) {
        console.warn('useTaxRates: tax-rates fetch failed, using defaults', e);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return { taxRates, loading };
}

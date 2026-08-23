import { Store, Hash, Truck, ShoppingCart } from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { FormSection } from './FormSection';
import type { ProductFormData } from '../types';

interface Props {
  form: ProductFormData;
  onChange: (field: keyof ProductFormData, value: string) => void;
}

export function SalesInfoSection({ form, onChange }: Props) {
  const esPorEncargo = form.por_encargo === 'true';

  return (
    <>
      <FormSection title="Canales de venta" index={3}>
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">Seleccioná dónde está publicado este producto:</p>
          <div className="flex flex-wrap gap-3">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.canal_mercadolibre === 'true'}
                onChange={e => onChange('canal_mercadolibre', e.target.checked ? 'true' : 'false')}
                className="h-4 w-4 rounded border-border accent-primary"
              />
              <span className="flex items-center gap-1.5 text-sm">
                <Store size={14} className="text-muted-foreground" /> Mercado Libre
              </span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.canal_web === 'true'}
                onChange={e => onChange('canal_web', e.target.checked ? 'true' : 'false')}
                className="h-4 w-4 rounded border-border accent-primary"
              />
              <span className="flex items-center gap-1.5 text-sm">
                <Store size={14} className="text-muted-foreground" /> Página web
              </span>
            </label>
          </div>
        </div>
      </FormSection>

      <FormSection title="Código de barras" index={3}>
        <div className="space-y-1.5">
          <Label htmlFor="codigo_barras" className="text-xs font-semibold flex items-center gap-1">
            <Hash size={12} className="text-muted-foreground" /> Código de barras (opcional)
          </Label>
          <Input
            id="codigo_barras"
            value={form.codigo_barras}
            onChange={e => onChange('codigo_barras', e.target.value)}
            placeholder="Ej. 7501234567890"
            className="h-9 text-sm font-mono"
          />
        </div>
      </FormSection>

      <FormSection title="Tipo de venta" index={3}>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold flex items-center gap-1">
              <ShoppingCart size={12} className="text-muted-foreground" /> Modalidad
            </Label>
            <select
              value={form.por_encargo}
              onChange={e => onChange('por_encargo', e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            >
              <option value="false">En stock</option>
              <option value="true">Por encargo</option>
            </select>
          </div>
          {esPorEncargo && (
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold flex items-center gap-1">
                <Truck size={12} className="text-muted-foreground" /> ¿Cómo se obtiene?
              </Label>
              <select
                value={form.encargo_busqueda}
                onChange={e => onChange('encargo_busqueda', e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              >
                <option value="">Seleccionar...</option>
                <option value="buscar_en_tienda">Ir a buscar a la tienda del proveedor</option>
                <option value="proveedor_trae">El proveedor lo trae</option>
              </select>
            </div>
          )}
        </div>
      </FormSection>
    </>
  );
}

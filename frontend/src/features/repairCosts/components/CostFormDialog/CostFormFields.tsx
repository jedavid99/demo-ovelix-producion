import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Checkbox } from '@/shared/components/ui/checkbox';
import type { BrandOption, RepairCost, RepairCostForm, TaxRate } from '../../types/repairCosts.types';
import { loadBrandCatalog } from '../../services/repairCostsApi';
import { REPAIR_CATEGORIES } from '../../constants/repairCosts.constants';
import { BrandModelBuilder } from './BrandModelBuilder';
import { PricePreview } from './PricePreview';

interface CostFormFieldsProps {
  initial: RepairCost | null;
  categories: string[];
  taxRates: TaxRate[];
  submitting: boolean;
  onSubmit: (values: RepairCostForm) => Promise<void>;
  onCancel: () => void;
}

const EMPTY: RepairCostForm = {
  nombre: '',
  categoria: '',
  tipo_equipo: '',
  precio: 0,
  tiempo_estimado: '',
  descripcion: '',
  notas: '',
  modelo: null,
  marcas: [],
  modelos: [],
  activo: true,
};

function buildForm(initial: RepairCost | null): RepairCostForm {
  if (!initial) return { ...EMPTY };
  return {
    nombre: initial.nombre,
    categoria: initial.categoria,
    tipo_equipo: null,
    precio: Number(initial.precio) || 0,
    tiempo_estimado: initial.tiempo_estimado ?? '',
    descripcion: initial.descripcion ?? '',
    notas: initial.notas ?? '',
    modelo: null,
    marcas: (initial.marcas ?? []).map((m) => m.nombre),
    modelos: (initial.modelos ?? [])
      .filter((m) => m.marca?.nombre)
      .map((m) => ({ marca: m.marca.nombre, nombre: m.nombre })),
    activo: initial.activo,
  };
}

const Section = ({ eyebrow, children }: { eyebrow: string; children: ReactNode }) => (
  <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
    <div className="mb-5 flex items-center gap-3">
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{eyebrow}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
    {children}
  </section>
);

const selectClass =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary';

export function CostFormFields({ initial, categories, taxRates, submitting, onSubmit, onCancel }: CostFormFieldsProps) {
  const [form, setForm] = useState<RepairCostForm>(() => buildForm(initial));
  const [error, setError] = useState<string | null>(null);
  const [brands, setBrands] = useState<BrandOption[]>([]);

  useEffect(() => {
    loadBrandCatalog()
      .then(setBrands)
      .catch(() => setBrands([]));
  }, []);

  const set = <K extends keyof RepairCostForm>(key: K, value: RepairCostForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const setMarcasModelos = (marcas: string[], modelos: { marca: string; nombre: string }[]) => {
    setForm((prev) => ({ ...prev, marcas, modelos }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim()) {
      setError('El nombre es obligatorio');
      return;
    }
    if (!form.categoria.trim()) {
      setError('La categoría es obligatoria');
      return;
    }
    if (Number.isNaN(form.precio) || form.precio < 0) {
      setError('Ingresá un precio válido (mayor o igual a 0)');
      return;
    }
    setError(null);
    void onSubmit({
      ...form,
      nombre: form.nombre.trim(),
      categoria: form.categoria.trim(),
      tipo_equipo: null,
      tiempo_estimado: (form.tiempo_estimado ?? '').trim() || null,
      descripcion: (form.descripcion ?? '').trim() || null,
      notas: (form.notas ?? '').trim() || null,
      modelo: null,
      marcas: Array.from(new Set(form.marcas.map((m) => m.trim()).filter(Boolean))),
      modelos: form.modelos.filter((m) => m.marca.trim() && m.nombre.trim()),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Section eyebrow="La solución">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="rc-nombre" className="text-xs">Nombre</Label>
                <Input
                  id="rc-nombre"
                  value={form.nombre}
                  onChange={(e) => set('nombre', e.target.value)}
                  placeholder="ej: PIN de carga"
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rc-categoria" className="text-xs">Categoría</Label>
                <select
                  id="rc-categoria"
                  value={form.categoria}
                  onChange={(e) => set('categoria', e.target.value)}
                  className={selectClass}
                >
                  <option value="" disabled>
                    Elegí la categoría…
                  </option>
                  {[
                    ...REPAIR_CATEGORIES.map((c) => c.label),
                    ...categories.filter((c) => !REPAIR_CATEGORIES.some((r) => r.label === c)),
                  ].map((label) => (
                    <option key={label} value={label}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Section>

          <Section eyebrow="Precio y tiempo">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="rc-precio" className="text-xs">Precio base (lo que pagás)</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="rc-precio"
                    type="number"
                    min={0}
                    step="0.01"
                    value={Number.isNaN(form.precio) ? '' : form.precio}
                    onChange={(e) => set('precio', e.target.value === '' ? Number.NaN : Number(e.target.value))}
                    placeholder="10000"
                    className="h-9 text-sm pl-7"
                  />
                </div>
                <PricePreview base={Number.isNaN(form.precio) ? 0 : form.precio} rates={taxRates} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rc-tiempo" className="text-xs">Tiempo estimado</Label>
                <Input
                  id="rc-tiempo"
                  value={form.tiempo_estimado ?? ''}
                  onChange={(e) => set('tiempo_estimado', e.target.value)}
                  placeholder="ej: 1-2 horas"
                  className="h-9 text-sm"
                />
              </div>
            </div>
          </Section>
        </div>

        <Section eyebrow="Equipos que aplican">
          <BrandModelBuilder
            brands={brands}
            selectedMarcas={form.marcas}
            selectedModelos={form.modelos}
            onChange={setMarcasModelos}
          />
        </Section>

        <Section eyebrow="Detalle">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs">Descripción para el público</Label>
              <Textarea
                id="rc-desc"
                value={form.descripcion ?? ''}
                onChange={(e) => set('descripcion', e.target.value)}
                placeholder="Qué incluye la solución, repuestos usados, alcance…"
                rows={3}
                className="text-sm resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Notas internas (solo las ves vos)</Label>
              <Textarea
                id="rc-notas"
                value={form.notas ?? ''}
                onChange={(e) => set('notas', e.target.value)}
                placeholder="Observaciones para el servicio técnico…"
                rows={2}
                className="text-sm resize-none"
              />
            </div>
          </div>
        </Section>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
          <div>
            <p className="text-sm font-semibold text-foreground">Solución activa</p>
            <p className="text-xs text-muted-foreground">Visible en el tarifario y para tus clientes</p>
          </div>
          <Checkbox checked={form.activo} onCheckedChange={(v) => set('activo', v === true)} />
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2">
            <p className="text-xs font-medium text-destructive">{error}</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-border">
        <Button variant="outline" onClick={onCancel} type="button" size="sm" className="h-8 text-xs">
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting} size="sm" className="h-8 text-xs shadow-sm">
          {submitting && <Loader2 size={14} className="mr-1.5 animate-spin" />}
          {initial ? 'Guardar cambios' : 'Crear costo'}
        </Button>
      </div>
    </form>
  );
}

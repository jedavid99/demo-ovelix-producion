import { useMemo, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  Calculator,
  Pencil,
  Plus,
  Power,
  Search,
  Trash2,
  Loader2,
  Clock,
  Tag,
  DollarSign,
  ArrowUpRight,
  Hash,
  X,
  Filter,
  MoreHorizontal,
} from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useToast } from '@/shared/components/ui/use-toast';
import { useListCache } from '@/shared/hooks/useListCache';
import { repairCostsCacheKey, repairCostsData } from '@/shared/lib/dataCaches';
import { repairCostsApi } from '../services/repairCostsApi';
import { CostFormDialog } from '../components/CostFormDialog';
import type { RepairCost, RepairCostForm, TaxRate } from '../types/repairCosts.types';

function formatARS(n: number): string {
  return '$ ' + n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const finalPrice = (base: number, pct: number) => Math.round(base * (1 + pct / 100) * 100) / 100;

const errMsg = (err: unknown): string => {
  const e = err as { response?: { data?: { message?: string } }; message?: string };
  return e?.response?.data?.message || e?.message || 'Ocurrió un error inesperado';
};

function StatementRow({
  label,
  value,
  icon,
  accent,
  iconBg,
  sub,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  accent: string;
  iconBg: string;
  sub: string;
}) {
  return (
    <Card className={`border-l-4 ${accent} transition-shadow cursor-pointer hover:shadow-sm`}>
      <CardContent className="p-3.5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground">{label}</p>
            <p className="text-[22px] font-bold leading-none tracking-tight mt-1.5 tabular-nums truncate">{value}</p>
            <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
              <ArrowUpRight className="h-2.5 w-2.5" />
              {sub}
            </p>
          </div>
          <div className={`h-6 w-6 rounded-md flex items-center justify-center ${iconBg}`}>{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function RepairCostsPage() {
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [onlyActive, setOnlyActive] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<RepairCost | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    data: cached,
    loading,
    error,
    refresh,
  } = useListCache<{ costs: RepairCost[]; taxRates: TaxRate[] }>(repairCostsCacheKey(), () => repairCostsData());

  const costs = useMemo(() => cached?.costs ?? [], [cached]);
  const taxRates = useMemo(() => cached?.taxRates ?? [], [cached]);
  const reload = () => {
    void refresh();
  };

  const categories = useMemo(() => Array.from(new Set(costs.map((c) => c.categoria))).sort(), [costs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return costs.filter((c) => {
      if (onlyActive && !c.activo) return false;
      if (categoryFilter !== 'all' && c.categoria !== categoryFilter) return false;
      if (q) {
        const haystack = [
          c.nombre,
          c.categoria,
          c.modelo ?? '',
          c.descripcion ?? '',
          c.notas ?? '',
          (c.marcas ?? []).map((m) => m.nombre).join(' '),
          (c.modelos ?? []).map((m) => m.nombre).join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [costs, search, categoryFilter, onlyActive]);

  const activeRates = useMemo(() => taxRates.filter((r) => r.activo && (r.porcentaje ?? 0) > 0), [taxRates]);

  const activeCount = costs.filter((c) => c.activo).length;
  const avgPrice =
    costs.length > 0
      ? Math.round((costs.reduce((a, c) => a + (Number(c.precio) || 0), 0) / costs.length) * 100) / 100
      : 0;

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (cost: RepairCost) => {
    setEditing(cost);
    setDialogOpen(true);
  };

  const handleSubmit = async (values: RepairCostForm) => {
    setSubmitting(true);
    try {
      if (editing) {
        await repairCostsApi.updateRepairCost(editing.id, values);
        toast({ title: 'Costo actualizado', description: 'Los cambios se guardaron correctamente' });
      } else {
        await repairCostsApi.createRepairCost(values);
        toast({ title: 'Costo creado', description: 'El costo de reparación se agregó correctamente' });
      }
      setDialogOpen(false);
      reload();
    } catch (err: unknown) {
      toast({ title: 'Error', description: errMsg(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (cost: RepairCost) => {
    setTogglingId(cost.id);
    try {
      await repairCostsApi.updateRepairCost(cost.id, { activo: !cost.activo });
      reload();
    } catch (err: unknown) {
      toast({ title: 'Error', description: errMsg(err), variant: 'destructive' });
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (cost: RepairCost) => {
    if (!window.confirm(`¿Eliminar "${cost.nombre}"? Esta acción no se puede deshacer.`)) return;
    setDeletingId(cost.id);
    try {
      await repairCostsApi.deleteRepairCost(cost.id);
      reload();
      toast({ title: 'Costo eliminado' });
    } catch (err: unknown) {
      toast({ title: 'Error', description: errMsg(err), variant: 'destructive' });
    } finally {
      setDeletingId(null);
    }
  };

  const hasActiveFilters = search !== '' || categoryFilter !== 'all' || onlyActive;

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setOnlyActive(false);
  };

  const kpiItems = [
    {
      label: 'Soluciones',
      value: String(costs.length),
      icon: <Calculator className="h-3.5 w-3.5 text-primary" />,
      accent: 'border-l-primary',
      iconBg: 'bg-primary/10',
      sub: 'registros',
    },
    {
      label: 'Activas',
      value: String(activeCount),
      icon: <Power className="h-3.5 w-3.5 text-emerald-600" />,
      accent: 'border-l-emerald-500',
      iconBg: 'bg-emerald-500/10',
      sub: 'disponibles',
    },
    {
      label: 'Categorías',
      value: String(categories.length),
      icon: <Tag className="h-3.5 w-3.5 text-amber-600" />,
      accent: 'border-l-amber-500',
      iconBg: 'bg-amber-500/10',
      sub: 'tipos',
    },
    {
      label: 'Precio promedio',
      value: formatARS(avgPrice),
      icon: <DollarSign className="h-3.5 w-3.5 text-primary" />,
      accent: 'border-l-primary',
      iconBg: 'bg-primary/10',
      sub: 'base',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary mb-1">
            Operacion · Taller
          </p>
          <h1 className="text-[22px] font-bold tracking-tight text-foreground leading-none">
            Costos de Reparaciones
          </h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            Tarifario de soluciones: precio base, tiempo estimado y precio final por porcentaje aplicado.
          </p>
        </div>
        <Button onClick={openCreate} size="sm" className="h-8 text-xs shadow-sm">
          <Plus className="h-3.5 w-3.5 mr-1.5" />
          Nuevo costo
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpiItems.map((it) => (
          <StatementRow
            key={it.label}
            label={it.label}
            value={it.value}
            icon={it.icon}
            accent={it.accent}
            iconBg={it.iconBg}
            sub={it.sub}
          />
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/30 px-3 py-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar por nombre, categoría o descripción..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-8 pl-8 pr-8 rounded-lg border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-8 rounded-lg border bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">Todas</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <Badge
              variant={onlyActive ? 'default' : 'outline'}
              className="cursor-pointer transition-colors hover:bg-primary/10 text-xs"
              onClick={() => setOnlyActive(!onlyActive)}
            >
              Activas
            </Badge>
          </div>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={clearFilters}>
              <X className="h-3.5 w-3.5 mr-1" />
              Limpiar
            </Button>
          )}
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap gap-1.5">
            {categoryFilter !== 'all' && (
              <Badge variant="secondary" className="text-xs gap-1 pr-1">
                <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                {categoryFilter}
                <button
                  onClick={() => setCategoryFilter('all')}
                  className="ml-0.5 rounded-full hover:bg-muted p-0.5"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            )}
            {onlyActive && (
              <Badge variant="secondary" className="text-xs gap-1 pr-1">
                Solo activas
                <button onClick={() => setOnlyActive(false)} className="ml-0.5 rounded-full hover:bg-muted p-0.5">
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            )}
            {search && (
              <Badge variant="secondary" className="text-xs gap-1 pr-1">
                "{search}"
                <button onClick={() => setSearch('')} className="ml-0.5 rounded-full hover:bg-muted p-0.5">
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <Card className="border shadow-sm overflow-hidden">
        <CardContent className="p-0">
          {loading && costs.length === 0 ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} variant="rectangular" className="h-12 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="p-10 flex flex-col items-center justify-center text-center">
              <AlertCircle size={48} className="text-destructive mb-4" />
              <p className="text-lg font-semibold text-foreground mb-1">Error al cargar los costos</p>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-4">{error}</p>
              <Button variant="outline" onClick={reload}>
                Reintentar
              </Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center mb-3">
                <Calculator className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">Sin costos de reparación</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                Ajusta los filtros o creá uno nuevo con el botón "Nuevo costo"
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full min-w-[720px] text-xs">
                  <thead>
                    <tr className="border-b bg-card/80 backdrop-blur-sm">
                      <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <Hash size={12} /> Nombre
                        </span>
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <Tag size={12} /> Categoría
                        </span>
                      </th>
                      <th className="hidden lg:table-cell px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> Tiempo
                        </span>
                      </th>
                      <th className="px-3 py-2 text-right font-medium text-muted-foreground uppercase tracking-wider">
                        <span className="flex items-center justify-end gap-1">
                          <DollarSign size={12} /> Precio base
                        </span>
                      </th>
                      {activeRates.map((r) => (
                        <th
                          key={r.id}
                          className="px-3 py-2 text-right font-medium text-muted-foreground uppercase tracking-wider"
                           title={`Con ${r.porcentaje}%`}
                        >
                          {r.nombre} ({r.porcentaje}%)
                        </th>
                      ))}
                      <th className="px-3 py-2 text-center font-medium text-muted-foreground uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-3 py-2 w-10 text-center font-medium text-muted-foreground uppercase tracking-wider">
                        <MoreHorizontal size={12} className="mx-auto" />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((cost) => (
                      <tr
                        key={cost.id}
                        className="border-b border-border/50 last:border-0 hover:bg-muted/40 transition-colors group"
                      >
                        <td className="px-3 py-2.5 max-w-[180px]">
                          <p className="font-medium text-xs leading-none truncate">{cost.nombre}</p>
                          {(cost.descripcion || cost.notas) && (
                            <p className="text-[11px] text-muted-foreground mt-0.5 max-w-[140px] truncate">
                              {cost.descripcion || cost.notas}
                            </p>
                          )}
                          {(cost.marcas?.length > 0 || cost.modelos?.length > 0) && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {(cost.marcas ?? []).map((b) => (
                                <span
                                  key={b.id}
                                  className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-semibold text-muted-foreground capitalize"
                                >
                                  {b.nombre}
                                </span>
                              ))}
                              {(cost.modelos ?? []).map((m) => (
                                <span
                                  key={m.id}
                                  className="px-1.5 py-0.5 rounded bg-primary/10 text-[10px] font-semibold text-primary"
                                >
                                  {m.nombre}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge variant="outline" className="text-[11px]">
                            {cost.categoria}
                          </Badge>
                        </td>
                        <td className="hidden lg:table-cell px-3 py-2.5 text-muted-foreground">
                          {cost.tiempo_estimado || '—'}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums">
                          {formatARS(Number(cost.precio) || 0)}
                        </td>
                        {activeRates.map((r) => (
                          <td
                            key={r.id}
                            className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums"
                          >
                            {formatARS(finalPrice(Number(cost.precio) || 0, r.porcentaje))}
                          </td>
                        ))}
                        <td className="px-3 py-2.5 text-center">
                          <Badge variant={cost.activo ? 'success' : 'secondary'} size="sm">
                            {cost.activo ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-end gap-0.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 opacity-60 group-hover:opacity-100 transition"
                              onClick={() => toggleActive(cost)}
                              title={cost.activo ? 'Desactivar' : 'Activar'}
                              disabled={togglingId === cost.id}
                            >
                              {togglingId === cost.id ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <Power size={14} className={cost.activo ? 'text-primary' : 'text-muted-foreground'} />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 opacity-60 group-hover:opacity-100 transition"
                              onClick={() => openEdit(cost)}
                              title="Editar"
                            >
                              <Pencil size={14} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 opacity-60 group-hover:opacity-100 transition text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => handleDelete(cost)}
                              disabled={deletingId === cost.id}
                              title="Eliminar"
                            >
                              {deletingId === cost.id ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <Trash2 size={14} />
                              )}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="grid gap-2 p-3 md:hidden">
                {filtered.map((cost) => (
                  <div key={cost.id} className="rounded-xl border bg-card p-3 flex gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`inline-block h-2 w-2 rounded-full ${cost.activo ? 'bg-emerald-500' : 'bg-gray-400'}`}
                        />
                        <p className="font-medium text-xs leading-none truncate">{cost.nombre}</p>
                      </div>
                      {(cost.descripcion || cost.notas) && (
                        <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                          {cost.descripcion || cost.notas}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground">
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                          {cost.categoria}
                        </Badge>
                        {cost.tiempo_estimado && <span>{cost.tiempo_estimado}</span>}
                        <span className="font-mono font-semibold text-foreground">
                          {formatARS(Number(cost.precio) || 0)}
                        </span>
                      </div>
                      {(cost.marcas?.length > 0 || cost.modelos?.length > 0) && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {(cost.marcas ?? []).map((b) => (
                            <span
                              key={b.id}
                              className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-semibold text-muted-foreground capitalize"
                            >
                              {b.nombre}
                            </span>
                          ))}
                          {(cost.modelos ?? []).map((m) => (
                            <span
                              key={m.id}
                              className="px-1.5 py-0.5 rounded bg-primary/10 text-[10px] font-semibold text-primary"
                            >
                              {m.nombre}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-[10px]"
                          onClick={() => toggleActive(cost)}
                          disabled={togglingId === cost.id}
                        >
                          {togglingId === cost.id ? (
                            <Loader2 size={12} className="animate-spin mr-1" />
                          ) : (
                            <Power size={12} className="mr-1" />
                          )}
                          {cost.activo ? 'Desactivar' : 'Activar'}
                        </Button>
                        <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => openEdit(cost)}>
                          <Pencil size={12} className="mr-1" /> Editar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-[10px] text-destructive hover:text-destructive"
                          onClick={() => handleDelete(cost)}
                          disabled={deletingId === cost.id}
                        >
                          {deletingId === cost.id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <Trash2 size={12} />
                          )}
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-col items-end justify-between shrink-0">
                      <Badge variant={cost.activo ? 'success' : 'secondary'} size="sm" className="h-5 text-[10px] px-1.5 rounded-full border-0 shadow-none">
                        {cost.activo ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-4 py-2.5 border-t text-[11px] text-muted-foreground">
                Mostrando {filtered.length} de {costs.length} soluciones
                {activeRates.length === 0 && (
                  <span className="ml-2">
                    · Configurá impuestos en{' '}
                    <span className="font-semibold text-foreground">Configuración → Porcentajes</span> para ver precios
                    finales.
                  </span>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <CostFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initial={editing}
        categories={categories}
        taxRates={taxRates}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

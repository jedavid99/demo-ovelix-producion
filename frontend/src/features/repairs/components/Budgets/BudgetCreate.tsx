import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Phone,
  Contact,
  Smartphone,
  Wrench,
  Store,
  Tag,
  Receipt,
  ArrowLeft,
  Save,
  Plus,
  X,
  Check,
  Percent,
} from 'lucide-react';
import { formatCurrency, DEVICE_TYPES } from './Budgets.types';
import type { NewBudget, BudgetErrors, BudgetItem } from './Budgets.types';
import type { TaxRate } from '@/features/settings/types/settings.types';
import { cn } from '@/shared/lib/utils';

interface BudgetCreateProps {
  onClose: () => void;
  isEditing?: boolean;
  newBudget: NewBudget;
  onBudgetChange: (field: string, value: string | number | boolean) => void;
  onSave: () => void;
  errors: BudgetErrors;
  isSubmitting: boolean;
  taxRates: TaxRate[];
  deviceCategories: string[];
  onItemChange: (id: string, field: 'deviceType' | 'device' | 'price' | 'aplicaPorcentaje', value: string | number | boolean) => void;
  onAddItem: () => void;
  onRemoveItem: (id: string) => void;
}

const TIPO_OPTIONS = [
  { value: 'venta', label: 'Venta', hint: 'Presupuesto de venta', icon: Store },
  { value: 'reparacion', label: 'Reparación', hint: 'Presupuesto de reparación', icon: Wrench },
];

const BUDGET_CATEGORY_OPTIONS = ['Equipo', 'Accesorio', 'Servicio', 'Otro'];

const FALLBACK_CATEGORIES = ['Celular', 'Tablet', 'Portátil', 'Consola', 'Smartwatch', 'Otro'];

const inputClass =
  'w-full px-3 py-2.5 border-2 border-border rounded-lg bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all disabled:cursor-not-allowed disabled:opacity-50';

const selectClass =
  'w-full px-3 py-2.5 border-2 border-border rounded-lg bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all disabled:cursor-not-allowed disabled:opacity-50';

function useCountUp(value: number, duration = 360) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(0);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || value === prev.current) {
      setDisplay(value);
      prev.current = value;
      return;
    }
    const start = prev.current;
    const change = value - start;
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(start + change * eased);
      if (p < 1) raf = requestAnimationFrame(step);
      else prev.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return display;
}

const SectionHeader = ({ title, description }: { title: string; description?: string }) => (
  <div className="mb-4">
    <h3 className="text-lg font-bold text-foreground">{title}</h3>
    {description && <p className="text-sm text-muted-foreground mt-0.5">{description}</p>}
  </div>
);

export const BudgetCreate: React.FC<BudgetCreateProps> = ({
  onClose,
  isEditing = false,
  newBudget,
  onBudgetChange,
  onSave,
  errors,
  isSubmitting,
  taxRates,
  deviceCategories,
  onItemChange,
  onAddItem,
  onRemoveItem,
}) => {
  const visibleTaxRates = useMemo(() => {
    if (!newBudget.tipo) return [];
    const isVenta = newBudget.tipo === 'venta';
    return taxRates.filter(
      (rate) =>
        rate.activo &&
        (!rate.seccion ||
          rate.seccion === 'ambos' ||
          (isVenta
            ? rate.seccion === 'ventas' || rate.seccion === 'venta'
            : rate.seccion === 'reparaciones' || rate.seccion === 'reparacion'))
    );
  }, [taxRates, newBudget.tipo]);

  const hasTipo = Boolean(newBudget.tipo);
  const isRepair = newBudget.tipo === 'reparacion';
  const hasAmount = newBudget.baseTotal > 0;
  const animatedTotal = useCountUp(newBudget.total);

  const items = newBudget.items;

  const filledReceiptItems = items.filter((it) => it.device.trim() || it.deviceType.trim() || (Number(it.price) || 0) > 0);
  const emptySlip = !newBudget.clientName && !newBudget.clientDni && filledReceiptItems.length === 0;
  const pct = newBudget.taxRatePorct || 0;
  const itemPrice = (it: BudgetItem) =>
    (Number(it.price) || 0) * (it.aplicaPorcentaje && pct > 0 ? 1 + pct / 100 : 1);

  const receiptHeader = [
    { label: 'Cliente', value: newBudget.clientName, show: Boolean(newBudget.clientName) },
    { label: 'DNI', value: newBudget.clientDni, show: Boolean(newBudget.clientDni) },
    { label: 'Teléfono', value: newBudget.clientPhone, show: Boolean(newBudget.clientPhone) },
    {
      label: 'Dispositivo',
      value: `${newBudget.deviceType ? `${newBudget.deviceType} · ` : ''}${newBudget.device}`,
      show: Boolean(newBudget.device),
    },
    {
      label: 'Aseguradora',
      value: newBudget.aseguradoraNombre,
      show: newBudget.esAseguradora && Boolean(newBudget.aseguradoraNombre),
    },
  ];

  const filledCount = [
    Boolean(newBudget.clientName),
    Boolean(newBudget.clientPhone),
    Boolean(newBudget.tipo),
    Boolean(newBudget.device),
    filledReceiptItems.length > 0,
  ].filter(Boolean).length;
  const progressPct = Math.round((filledCount / 5) * 100);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-background -m-4 md:-m-6 p-4 md:p-6">
      <div className="mx-auto w-full max-w-[1120px]">
        {/* Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Volver a presupuestos"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">
                {isEditing ? 'Editando' : 'Nuevo'}
              </p>
              <h1 className="text-2xl font-bold tracking-tight leading-none mt-0.5">
                {isEditing ? 'Editar presupuesto' : 'Nuevo presupuesto'}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">Completá los datos para generar la cotización</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-600">
              {isEditing ? 'Editando' : 'Borrador'}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-5">
          <div className="h-1 w-full bg-border rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-indigo-600 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">{progressPct}% completado</p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.65fr_0.9fr] items-start">
          {/* Formulario */}
          <div className="space-y-5">
            {/* Sección: Cliente */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="rounded-xl border bg-card shadow-sm p-5"
            >
              <SectionHeader title="Cliente" description="Datos del cliente que recibe el presupuesto" />
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-foreground">Nombre completo</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={newBudget.clientName}
                      onChange={(e) => onBudgetChange('clientName', e.target.value)}
                      placeholder="Nombre y apellido"
                      className={cn(inputClass, 'pl-9', errors.clientName && 'border-destructive focus:ring-destructive')}
                    />
                  </div>
                  {errors.clientName && <p className="text-xs font-medium text-destructive">{errors.clientName}</p>}
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">DNI</label>
                    <div className="relative">
                      <Contact className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        value={newBudget.clientDni}
                        onChange={(e) => onBudgetChange('clientDni', e.target.value)}
                        placeholder="00.000.000"
                        inputMode="numeric"
                        className={cn(inputClass, 'pl-9', errors.clientDni && 'border-destructive focus:ring-destructive')}
                      />
                    </div>
                    {errors.clientDni && <p className="text-xs font-medium text-destructive">{errors.clientDni}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">Teléfono</label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="tel"
                        value={newBudget.clientPhone}
                        onChange={(e) => onBudgetChange('clientPhone', e.target.value)}
                        placeholder="11 2345 6789"
                        inputMode="tel"
                        className={cn(inputClass, 'pl-9', errors.clientPhone && 'border-destructive focus:ring-destructive')}
                      />
                    </div>
                    {errors.clientPhone && <p className="text-xs font-medium text-destructive">{errors.clientPhone}</p>}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Sección: Dispositivo */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut', delay: 0.05 }}
              className="rounded-xl border bg-card shadow-sm p-5"
            >
              <SectionHeader title="Dispositivo" description="Equipo al que se le realiza el presupuesto" />
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_10rem]">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">Dispositivo</label>
                    <div className="relative">
                      <Smartphone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        value={newBudget.device}
                        onChange={(e) => onBudgetChange('device', e.target.value)}
                        placeholder="Ej. iPhone 12, Samsung A54, Notebook HP..."
                        className={cn(inputClass, 'pl-9', errors.device && 'border-destructive focus:ring-destructive')}
                      />
                    </div>
                    {errors.device && <p className="text-xs font-medium text-destructive">{errors.device}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">Tipo</label>
                    <select
                      value={newBudget.deviceType}
                      onChange={(e) => onBudgetChange('deviceType', e.target.value)}
                      className={selectClass}
                    >
                      <option value="">Tipo</option>
                      {DEVICE_TYPES.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Sección: Detalle */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut', delay: 0.1 }}
              className="rounded-xl border bg-card shadow-sm p-5"
            >
              <SectionHeader title="Detalle" description="Tipo y categoría del presupuesto" />
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-foreground">Tipo de presupuesto</label>
                  <div className="grid grid-cols-2 gap-3">
                    {TIPO_OPTIONS.map((opt) => {
                      const active = newBudget.tipo === opt.value;
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => onBudgetChange('tipo', opt.value)}
                          className={cn(
                            'p-4 rounded-xl border-2 transition-all text-center',
                            active
                              ? 'border-blue-500 bg-primary/5 shadow-sm'
                              : 'border-border hover:border-blue-300 hover:bg-muted'
                          )}
                        >
                          <Icon
                            size={20}
                            className={cn('mx-auto mb-1.5', active ? 'text-primary' : 'text-muted-foreground')}
                          />
                          <span className={cn('block text-sm font-medium', active ? 'text-primary' : 'text-foreground')}>
                            {opt.label}
                          </span>
                          <span className="block text-[11px] text-muted-foreground mt-0.5">{opt.hint}</span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.tipo && <p className="text-xs font-medium text-destructive">{errors.tipo}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-foreground">Categoría del presupuesto</label>
                  <div className="relative">
                    <Tag className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <select
                      value={newBudget.category}
                      onChange={(e) => onBudgetChange('category', e.target.value)}
                      className={cn(selectClass, 'pl-9')}
                    >
                      <option value="">Seleccionar...</option>
                      {BUDGET_CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  {errors.category && <p className="text-xs font-medium text-destructive">{errors.category}</p>}
                </div>
              </div>
            </motion.div>

            {/* Sección: Modalidad */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut', delay: 0.15 }}
              className="rounded-xl border bg-card shadow-sm p-5"
            >
              <SectionHeader title="Modalidad" description="Opciones especiales del presupuesto" />
              <div className="space-y-3">
                <label
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-all',
                    newBudget.esAseguradora
                      ? 'border-blue-500 bg-primary/5'
                      : 'border-border hover:border-blue-300 hover:bg-muted'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={newBudget.esAseguradora}
                    onChange={(e) => onBudgetChange('esAseguradora', e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-ring"
                  />
                  <span>
                    <span className="block text-sm font-medium text-foreground">Va dirigido a una aseguradora</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      El PDF muestra solo el precio final y el nombre de la aseguradora.
                    </span>
                  </span>
                </label>
                <AnimatePresence>
                  {newBudget.esAseguradora && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-foreground">Nombre de la aseguradora</label>
                        <div className="relative">
                          <Store className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <input
                            type="text"
                            value={newBudget.aseguradoraNombre}
                            onChange={(e) => onBudgetChange('aseguradoraNombre', e.target.value)}
                            placeholder="Ej. Sancor Seguros, La Caja..."
                            className={cn(inputClass, 'pl-9', errors.aseguradoraNombre && 'border-destructive focus:ring-destructive')}
                          />
                        </div>
                        {errors.aseguradoraNombre && <p className="text-xs font-medium text-destructive">{errors.aseguradoraNombre}</p>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Sección: Productos */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut', delay: 0.2 }}
              className="rounded-xl border bg-card shadow-sm p-5"
            >
              <SectionHeader title="Productos / Servicios" description="Ítems que componen el presupuesto" />
              {!hasTipo ? (
                <div className="rounded-xl border-2 border-dashed border-border bg-muted/30 px-4 py-8 text-center">
                  <Smartphone className="mx-auto mb-2 text-muted-foreground h-6 w-6" />
                  <p className="text-sm text-muted-foreground">
                    Seleccioná si es <span className="font-medium text-foreground">venta</span> o{' '}
                    <span className="font-medium text-foreground">reparación</span> para agregar productos y servicios.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {items.map((item: BudgetItem, index: number) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.2 }}
                        className="rounded-xl border-2 border-border p-3 md:p-4"
                      >
                        <div className="grid grid-cols-1 gap-2 md:grid-cols-[8.5rem_1fr_8.5rem_8.5rem_2.5rem] md:items-start">
                          <div className="space-y-1">
                            <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Tipo</label>
                            <select
                              value={item.deviceType}
                              onChange={(e) => onItemChange(item.id, 'deviceType', e.target.value)}
                              className={selectClass}
                            >
                              <option value="">Tipo</option>
                              {(deviceCategories.length ? deviceCategories : FALLBACK_CATEGORIES).map((type) => (
                                <option key={type} value={type}>{type}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                              {isRepair ? 'Servicio / Repuesto' : 'Producto'}
                            </label>
                            <input
                              type="text"
                              value={item.device}
                              onChange={(e) => onItemChange(item.id, 'device', e.target.value)}
                              placeholder={isRepair ? 'Servicio o repuesto' : 'Producto'}
                              className={inputClass}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Precio</label>
                            <div className="relative">
                              <input
                                type="number"
                                value={item.price || ''}
                                onChange={(e) => onItemChange(item.id, 'price', e.target.value)}
                                placeholder="0,00"
                                min={0}
                                step={0.01}
                                className={cn(inputClass, 'pr-7 font-mono')}
                              />
                              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">$</span>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Porcentaje</label>
                            {newBudget.taxRatePorct > 0 ? (
                              <button
                                type="button"
                                onClick={() => onItemChange(item.id, 'aplicaPorcentaje', !item.aplicaPorcentaje)}
                                className={cn(
                                  'flex h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border-2 px-2 font-mono text-xs transition-all',
                                  item.aplicaPorcentaje
                                    ? 'border-blue-500 bg-primary/5 text-primary shadow-sm'
                                    : 'border-border text-muted-foreground hover:border-blue-300 hover:bg-muted'
                                )}
                              >
                                <Percent size={12} />
                                +{newBudget.taxRatePorct}%
                              </button>
                            ) : (
                              <div className="flex h-[38px] items-center justify-center rounded-lg border-2 border-dashed border-border font-mono text-[11px] text-muted-foreground">
                                Sin %
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            className="mt-4 flex h-8 w-8 items-center justify-center rounded-lg border-2 border-border text-muted-foreground transition-colors hover:border-destructive hover:bg-destructive/5 hover:text-destructive"
                            aria-label={`Eliminar producto ${index + 1}`}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={onAddItem}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary"
                  >
                    <Plus className="h-4 w-4" />
                    Agregar producto
                  </button>
                  {errors.items && <p className="text-xs font-medium text-destructive">{errors.items}</p>}

                  <AnimatePresence>
                    {isRepair && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-2 space-y-1.5">
                          <label className="block text-xs font-semibold text-foreground">Problema reportado</label>
                          <div className="relative">
                            <Wrench className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <textarea
                              value={newBudget.issue}
                              onChange={(e) => onBudgetChange('issue', e.target.value)}
                              placeholder="Descripción del problema"
                              rows={3}
                              className={cn(inputClass, 'pl-9 resize-none', errors.issue && 'border-destructive focus:ring-destructive')}
                            />
                          </div>
                          {errors.issue && <p className="text-xs font-medium text-destructive">{errors.issue}</p>}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>

            {/* Sección: Precio */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut', delay: 0.25 }}
              className="rounded-xl border bg-card shadow-sm p-5"
            >
              <SectionHeader title="Precio" description="Recargos, IVA y vigencia del presupuesto" />
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">Recargo / porcentaje</label>
                    <select
                      value={newBudget.taxRateId}
                      onChange={(e) => onBudgetChange('taxRateId', e.target.value)}
                      disabled={!hasTipo}
                      className={cn(selectClass, !hasTipo && 'text-muted-foreground')}
                    >
                      <option value="">
                        {!hasTipo ? 'Elegí el tipo primero' : 'Sin recargo'}
                      </option>
                      {visibleTaxRates.map((rate) => (
                        <option key={rate.id} value={rate.id}>
                          {rate.nombre} · +{Number(rate.porcentaje)}%
                        </option>
                      ))}
                      {hasTipo && visibleTaxRates.length === 0 && (
                        <option value="" disabled>Sin porcentajes activos</option>
                      )}
                    </select>
                    {newBudget.taxRateName && (
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium">{newBudget.taxRateName}</span> · Se aplica por ítem
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">Vigencia</label>
                    <div className="relative">
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={newBudget.vigenciaDias}
                        onChange={(e) => onBudgetChange('vigenciaDias', e.target.value)}
                        placeholder="7"
                        className={cn(inputClass, 'pr-12 font-mono', errors.vigenciaDias && 'border-destructive focus:ring-destructive')}
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">días</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Vence el{' '}
                      <span className="font-medium">
                        {(() => {
                          const d = new Date();
                          d.setDate(d.getDate() + (Number(newBudget.vigenciaDias) || 7));
                          return d.toLocaleDateString('es-AR');
                        })()}
                      </span>
                    </p>
                    {errors.vigenciaDias && <p className="text-xs font-medium text-destructive">{errors.vigenciaDias}</p>}
                  </div>
                </div>

                {/* IVA */}
                <div className="rounded-xl border-2 border-border p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                        <Receipt className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Incluir IVA</p>
                        <p className="text-xs text-muted-foreground">Se suma al total del presupuesto</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={newBudget.incluyeIva}
                      onClick={() => onBudgetChange('incluyeIva', !newBudget.incluyeIva)}
                      className={cn(
                        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors',
                        newBudget.incluyeIva ? 'bg-primary' : 'bg-input'
                      )}
                    >
                      <span
                        className={cn(
                          'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-lg transition-transform',
                          newBudget.incluyeIva ? 'translate-x-5' : 'translate-x-0'
                        )}
                      />
                    </button>
                  </div>
                  <AnimatePresence>
                    {newBudget.incluyeIva && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 space-y-1.5">
                          <label className="block text-xs font-semibold text-foreground">Porcentaje de IVA</label>
                          <div className="relative w-36">
                            <input
                              type="number"
                              step="0.01"
                              min={0}
                              max={100}
                              value={newBudget.ivaPorcentaje}
                              onChange={(e) => onBudgetChange('ivaPorcentaje', e.target.value)}
                              className={cn(inputClass, 'pr-8 font-mono')}
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">%</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>

            {/* Botones */}
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                {isEditing ? 'Los cambios afectan al presupuesto pendiente.' : 'Guardalo para generar el número y compartirlo.'}
              </p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="flex-1 h-10 px-4 bg-card border-2 border-border rounded-xl hover:bg-muted transition-colors font-medium text-sm sm:flex-none"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={onSave}
                  disabled={isSubmitting}
                  className="flex-1 h-10 px-4 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors font-medium text-sm shadow-sm sm:flex-none flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? 'Guardando...' : (
                    <>
                      <Save className="h-4 w-4" />
                      {isEditing ? 'Guardar cambios' : 'Guardar presupuesto'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Comprobante (sidebar) */}
          <div className="lg:sticky lg:top-6 lg:self-start">
            <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
              {/* Header decorativo con stripe */}
              <div className="bg-[repeating-linear-gradient(45deg,#F59E0B_0_8px,#111827_8px_16px)] px-4 py-3">
                <div className="flex items-center justify-between">
                  
                  
                </div>
              </div>

              <div className="p-5">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {newBudget.esAseguradora ? 'Presupuesto para aseguradora' : 'Presupuesto de servicio'}
                </p>

                {emptySlip ? (
                  <div className="rounded-xl border-2 border-dashed border-border bg-muted/20 px-4 py-8 text-center">
                    <Receipt className="mx-auto mb-2 text-muted-foreground/60 h-6 w-6" />
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      El comprobante se arma mientras completás el formulario.<br />
                      Empezá por el cliente y los productos.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border-2 border-dashed border-border bg-muted/20 p-3 space-y-2">
                    <dl className="space-y-2">
                      {receiptHeader.map((line) =>
                        line.show ? (
                          <motion.div
                            key={line.label}
                            initial={{ opacity: 0, x: -4 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.25 }}
                            className="flex items-baseline justify-between gap-3"
                          >
                            <dt className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                              {line.label}
                            </dt>
                            <dd className="truncate text-right text-sm font-medium text-foreground">{line.value}</dd>
                          </motion.div>
                        ) : null
                      )}
                    </dl>

                    {filledReceiptItems.length > 0 && (
                      <div className="mt-3 border-t border-dashed border-border pt-2">
                        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                          {filledReceiptItems.length} {filledReceiptItems.length === 1 ? 'línea' : 'líneas'}
                        </p>
                        <dl className="space-y-1">
                          {filledReceiptItems.map((it) => (
                            <motion.div
                              key={it.id}
                              initial={{ opacity: 0, x: -4 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.25 }}
                              className="flex items-baseline justify-between gap-2"
                            >
                              <dt className="truncate text-sm text-foreground">
                                {it.device || (it.deviceType ? `${it.deviceType} (sin nombre)` : 'Producto')}
                              </dt>
                              <dd className="shrink-0 text-sm font-mono tabular-nums text-foreground">
                                {(Number(it.price) || 0) > 0 ? formatCurrency(itemPrice(it)) : '—'}
                              </dd>
                            </motion.div>
                          ))}
                        </dl>
                      </div>
                    )}
                  </div>
                )}

                {/* Totales */}
                <AnimatePresence>
                  {hasAmount && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 rounded-xl border-2 border-dashed border-border p-3 space-y-1.5">
                        {newBudget.incluyeIva && newBudget.ivaPorcentaje > 0 && (
                          <>
                            <div className="flex items-baseline justify-between gap-3">
                              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Subtotal</span>
                              <span className="text-sm font-mono tabular-nums text-muted-foreground">
                                {formatCurrency(animatedTotal / (1 + newBudget.ivaPorcentaje / 100))}
                              </span>
                            </div>
                            <div className="flex items-baseline justify-between gap-3">
                              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">IVA ({newBudget.ivaPorcentaje}%)</span>
                              <span className="text-sm font-mono tabular-nums text-muted-foreground">
                                {formatCurrency(animatedTotal - animatedTotal / (1 + newBudget.ivaPorcentaje / 100))}
                              </span>
                            </div>
                          </>
                        )}
                        <div className="flex items-baseline justify-between gap-3 pt-1.5 border-t border-border">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">A pagar</span>
                          <span className="text-2xl font-bold font-mono leading-none tabular-nums text-primary">
                            {formatCurrency(animatedTotal)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer del comprobante */}
              <div className="border-t border-dashed bg-muted/30 px-5 py-3">
                <div className="flex items-center justify-between gap-3 text-[11px]">
                  <span className="text-muted-foreground">Vigencia: {newBudget.vigenciaDias || 7} días</span>
                  <span className="text-right text-muted-foreground">
                    vence{' '}
                    {(() => {
                      const d = new Date();
                      d.setDate(d.getDate() + (Number(newBudget.vigenciaDias) || 7));
                      return d.toLocaleDateString('es-AR');
                    })()}
                  </span>
                </div>
                <p className="mt-1.5 text-[10px] leading-snug text-muted-foreground/70">
                  {newBudget.esAseguradora && newBudget.aseguradoraNombre
                    ? `Presupuesto para ${newBudget.aseguradoraNombre}.`
                    : 'Al aprobar, el precio queda fijo y pasa a reparaciones.'}
                </p>
              </div>

              {/* Step indicator */}
              <div className="border-t border-border px-5 py-2 bg-background/50">
                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>{filledCount}/5 campos</span>
                  <span>{progressPct}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetCreate;

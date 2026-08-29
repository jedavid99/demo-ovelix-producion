import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import {
  Printer,
  CheckCircle,
  XCircle,
  Pencil,
  Trash2,
  User,
  Smartphone,
  Calendar,
  FileText,
  Clock,
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { formatCurrency, getStatusBadge } from './Budgets.types';
import type { Budget } from './Budgets.types';

interface BudgetDetailProps {
  budget: Budget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onPrint?: (budget: Budget) => void;
}

const SectionLabel = ({ icon: Icon, label }: { icon: React.ElementType; label: string }) => (
  <div className="flex items-center gap-2 mb-3">
    <Icon className="h-3.5 w-3.5 text-muted-foreground" />
    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
  </div>
);

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-baseline justify-between gap-4 py-1.5">
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="truncate text-right text-sm font-medium text-foreground">{children}</dd>
  </div>
);

export const BudgetDetail: React.FC<BudgetDetailProps> = ({
  budget,
  open,
  onOpenChange,
  onApprove,
  onReject,
  onEdit,
  onDelete,
  onPrint,
}) => {
  if (!budget) return null;

  const editable = budget.status === 'Pendiente';
  const items = budget.items ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[560px]">
        <DialogHeader>
          <div className="flex items-center justify-between gap-3 pr-8">
            <DialogTitle className="flex items-center gap-2 text-lg">
              Presupuesto
              <span className="font-mono text-sm text-primary">#{budget.numero || budget.id.slice(0, 8)}</span>
            </DialogTitle>
            <Badge variant={getStatusBadge(budget.status)} size="sm">
              {budget.status}
            </Badge>
          </div>
          <DialogDescription className="sr-only">Detalle del presupuesto</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Cliente */}
          <div className="rounded-xl border border-border bg-card p-4">
            <SectionLabel icon={User} label="Cliente" />
            <dl>
              <Row label="Nombre">{budget.clientName}</Row>
              {budget.clientDni && <Row label="DNI">{budget.clientDni}</Row>}
              <Row label="Teléfono">{budget.clientPhone}</Row>
            </dl>
          </div>

          {/* Dispositivo */}
          <div className="rounded-xl border border-border bg-card p-4">
            <SectionLabel icon={Smartphone} label="Dispositivo" />
            <dl>
              <Row label="Equipo">{budget.device}</Row>
              {budget.deviceType && <Row label="Tipo">{budget.deviceType}</Row>}
              {budget.issue && <Row label="Problema">{budget.issue}</Row>}
              {budget.tipo && <Row label="Tipo">{budget.tipo === 'venta' ? 'Venta' : 'Reparación'}</Row>}
              {budget.category && <Row label="Categoría">{budget.category}</Row>}
              {budget.esAseguradora && (
                <Row label="Aseguradora">{budget.aseguradoraNombre || '—'}</Row>
              )}
            </dl>
          </div>

          {/* Modalidad especial */}
          {budget.sumaTotal === false && (
            <div className="rounded-xl border border-dashed border-amber-500/30 bg-amber-500/5 p-4">
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                Cotización con varias opciones: cada servicio tiene su precio y el cliente elige cuál realizar.
              </p>
            </div>
          )}

          {/* Productos */}
          {items.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-4">
              <SectionLabel icon={FileText} label="Productos / Servicios" />
              <ul className="space-y-1.5">
                {items.map((it, i) => (
                  <li key={it.id} className="flex items-baseline justify-between gap-3 py-1">
                    <span className="truncate text-sm text-foreground">
                      {it.device || it.deviceType || `Producto ${i + 1}`}
                    </span>
                    <span className="shrink-0 font-mono text-sm tabular-nums text-foreground">
                      {formatCurrency(it.price)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Totales */}
          <div className="rounded-xl border border-border bg-card p-4">
            <SectionLabel icon={FileText} label="Totales" />
              <dl className="space-y-1.5">
                {budget.incluyeIva && (budget.ivaPorcentaje ?? 0) > 0 && (
                  <>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-xs text-muted-foreground">Subtotal</dt>
                      <dd className="font-mono text-sm tabular-nums text-muted-foreground">
                        {formatCurrency((budget.total ?? 0) / (1 + (budget.ivaPorcentaje ?? 0) / 100))}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-xs text-muted-foreground">IVA ({budget.ivaPorcentaje}%)</dt>
                      <dd className="font-mono text-sm tabular-nums text-muted-foreground">
                        {formatCurrency((budget.total ?? 0) - (budget.total ?? 0) / (1 + (budget.ivaPorcentaje ?? 0) / 100))}
                      </dd>
                    </div>
                  </>
                )}
                <div className="flex items-baseline justify-between gap-4 border-t border-border pt-1.5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-primary">Total</dt>
                  <dd className="font-mono text-xl font-bold tabular-nums text-primary">
                    {formatCurrency(budget.total ?? 0)}
                  </dd>
                </div>
              </dl>
          </div>

          {/* Vigencia */}
          <div className="rounded-xl border border-border bg-card p-4">
            <SectionLabel icon={Clock} label="Vigencia" />
            <dl>
              <Row label="Válido por">{budget.vigenciaDias ?? 7} días</Row>
              <Row label="Vence el">
                {budget.fechaVencimiento
                  ? format(budget.fechaVencimiento, 'dd/MM/yyyy', { locale: es })
                  : '—'}
              </Row>
            </dl>
            {budget.status === 'Pendiente' && budget.fechaVencimiento && budget.fechaVencimiento < new Date() && (
              <div className="mt-3 rounded-lg bg-destructive/10 px-3 py-2">
                <p className="text-xs font-medium text-destructive">
                  Este presupuesto venció. No se puede aprobar ni modificar — emití uno nuevo.
                </p>
              </div>
            )}
          </div>

          {/* Aprobado */}
          {budget.status === 'Aprobado' && budget.repairNumber && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Enviado a reparaciones</p>
              <p className="mt-1 font-mono text-sm font-semibold text-foreground">Reparación N° {budget.repairNumber}</p>
            </div>
          )}

          {budget.status === 'Aprobado' && !budget.repairNumber && (
            <p className="text-sm text-muted-foreground">Aprobado — el precio queda fijado.</p>
          )}
        </div>

        <DialogFooter className="flex-wrap gap-2 pt-2">
          {onPrint && (
            <Button variant="outline" size="sm" onClick={() => onPrint(budget)} className="gap-1.5">
              <Printer className="h-4 w-4" />
              PDF
            </Button>
          )}
          {editable && budget.sumaTotal !== false && onApprove && (
            <Button size="sm" onClick={() => onApprove(budget.id)} className="gap-1.5 bg-emerald-600 hover:bg-emerald-700">
              <CheckCircle className="h-4 w-4" />
              Aprobar
            </Button>
          )}
          {editable && onReject && (
            <Button variant="destructive" size="sm" onClick={() => onReject(budget.id)} className="gap-1.5">
              <XCircle className="h-4 w-4" />
              Rechazar
            </Button>
          )}
          {editable && onEdit && (
            <Button variant="outline" size="sm" onClick={() => onEdit(budget.id)} className="gap-1.5">
              <Pencil className="h-4 w-4" />
              Editar
            </Button>
          )}
          {editable && onDelete && (
            <Button variant="ghost" size="sm" className="gap-1.5 text-destructive hover:text-destructive" onClick={() => onDelete(budget.id)}>
              <Trash2 className="h-4 w-4" />
              Eliminar
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BudgetDetail;

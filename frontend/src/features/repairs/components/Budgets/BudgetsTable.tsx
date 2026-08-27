import React from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Eye, Pencil, Trash2, CheckCircle, XCircle, Printer, FileText } from 'lucide-react';
import { EmptyState } from '@/shared/components/async/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { formatCurrency, getStatusBadge } from './Budgets.types';
import type { Budget } from './Budgets.types';

interface BudgetsTableProps {
  budgets: Budget[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  itemsPerPage: number;
  totalFiltered: number;
  onView?: (budgetId: string) => void;
  onEdit?: (budgetId: string) => void;
  onDelete?: (budgetId: string) => void;
  onApprove?: (budgetId: string) => void;
  onReject?: (budgetId: string) => void;
  onPrint?: (budget: Budget) => void;
}

const canEdit = (b: Budget) => b.status === 'Pendiente';

const StatusDot = ({ status }: { status: Budget['status'] }) => {
  const colors: Record<string, string> = {
    Pendiente: 'bg-amber-500',
    Aprobado: 'bg-emerald-500',
    Rechazado: 'bg-red-500',
    Completado: 'bg-blue-500',
    Vencido: 'bg-gray-400',
  };
  return <span className={`inline-block h-2 w-2 rounded-full ${colors[status] || 'bg-gray-400'}`} />;
};

export const BudgetsTable: React.FC<BudgetsTableProps> = ({
  budgets,
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  totalFiltered,
  onView,
  onEdit,
  onDelete,
  onApprove,
  onReject,
  onPrint,
}) => {
  if (budgets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Lista de presupuestos</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={FileText}
            title="No hay presupuestos que coincidan con los filtros"
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Lista de presupuestos</CardTitle>
          <span className="text-xs text-muted-foreground">{totalFiltered} resultado{totalFiltered !== 1 ? 's' : ''}</span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {/* Desktop table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border text-left text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-2.5 font-medium">ID</th>
                <th className="px-5 py-2.5 font-medium">Cliente</th>
                <th className="px-5 py-2.5 font-medium">Dispositivo</th>
                <th className="px-5 py-2.5 font-medium">Fecha</th>
                <th className="px-5 py-2.5 font-medium">Vigencia</th>
                <th className="px-5 py-2.5 font-medium">Estado</th>
                <th className="px-5 py-2.5 text-right font-medium">Total</th>
                <th className="px-5 py-2.5 text-center font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {budgets.map((budget) => {
                const editable = canEdit(budget);
                return (
                  <tr
                    key={budget.id}
                    className="border-b border-border/50 last:border-0 transition-colors hover:bg-muted/30"
                  >
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {budget.numero || budget.id.slice(0, 8)}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-foreground">{budget.clientName}</p>
                      <p className="text-xs text-muted-foreground">{budget.clientPhone}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-foreground">{budget.device}</p>
                      {budget.issue && (
                        <p className="max-w-[180px] truncate text-xs text-muted-foreground" title={budget.issue}>
                          {budget.issue}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-muted-foreground text-sm">
                      {format(budget.date, 'dd/MM/yy')}
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm">{budget.vigenciaDias ?? 7}d</span>
                      {budget.fechaVencimiento && (
                        <p className={
                          budget.status === 'Pendiente' && budget.fechaVencimiento < new Date()
                            ? 'text-xs font-medium text-destructive'
                            : 'text-xs text-muted-foreground'
                        }>
                          {format(budget.fechaVencimiento, 'dd/MM/yy')}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant={getStatusBadge(budget.status)} size="sm">
                        {budget.status}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-sm font-semibold tabular-nums">
                      {budget.sumaTotal === false ? '—' : formatCurrency(budget.total)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-center gap-0.5">
                        <Button variant="ghost" size="icon-sm" onClick={() => onView?.(budget.id)} title="Ver detalle">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {onPrint && (
                          <Button variant="ghost" size="icon-sm" onClick={() => onPrint(budget)} title="Imprimir PDF">
                            <Printer className="h-4 w-4" />
                          </Button>
                        )}
                        {editable && budget.sumaTotal !== false && onApprove && (
                          <Button variant="ghost" size="icon-sm" className="text-emerald-600 hover:text-emerald-600 hover:bg-emerald-500/10" onClick={() => onApprove(budget.id)} title="Aprobar">
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {editable && onReject && (
                          <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => onReject(budget.id)} title="Rechazar">
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {editable && onEdit && (
                          <Button variant="ghost" size="icon-sm" onClick={() => onEdit(budget.id)} title="Editar">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        )}
                        {editable && onDelete && (
                          <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => onDelete(budget.id)} title="Eliminar">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="lg:hidden divide-y divide-border/50">
          {budgets.map((budget) => {
            const editable = canEdit(budget);
            return (
              <div key={budget.id} className="px-4 py-3 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusDot status={budget.status} />
                      <p className="font-medium text-foreground truncate">{budget.clientName}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{budget.device}</p>
                  </div>
                  <Badge variant={getStatusBadge(budget.status)} size="sm" className="shrink-0">
                    {budget.status}
                  </Badge>
                </div>

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="font-mono">{budget.numero || budget.id.slice(0, 8)}</span>
                  <span>{format(budget.date, 'dd/MM/yy')}</span>
                  {budget.vigenciaDias && <span>{budget.vigenciaDias}d vigencia</span>}
                </div>

                {budget.sumaTotal !== false && (
                  <p className="font-mono text-sm font-semibold text-foreground tabular-nums">
                    {formatCurrency(budget.total)}
                  </p>
                )}

                <div className="flex items-center gap-1 pt-1">
                  <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs" onClick={() => onView?.(budget.id)}>
                    <Eye className="h-3.5 w-3.5" /> Ver
                  </Button>
                  {onPrint && (
                    <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs" onClick={() => onPrint(budget)}>
                      <Printer className="h-3.5 w-3.5" /> PDF
                    </Button>
                  )}
                  {editable && budget.sumaTotal !== false && onApprove && (
                    <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs text-emerald-600 hover:text-emerald-600" onClick={() => onApprove(budget.id)}>
                      <CheckCircle className="h-3.5 w-3.5" /> Aprobar
                    </Button>
                  )}
                  {editable && onEdit && (
                    <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs" onClick={() => onEdit(budget.id)}>
                      <Pencil className="h-3.5 w-3.5" /> Editar
                    </Button>
                  )}
                  {editable && onDelete && (
                    <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs text-destructive hover:text-destructive" onClick={() => onDelete(budget.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Mostrando {(currentPage - 1) * itemsPerPage + 1}–
            {Math.min(currentPage * itemsPerPage, totalFiltered)} de {totalFiltered}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
              Anterior
            </Button>
            <Button variant="outline" size="sm" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}>
              Siguiente
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

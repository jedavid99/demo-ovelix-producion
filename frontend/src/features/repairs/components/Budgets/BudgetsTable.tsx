import React from 'react';
import { format } from 'date-fns';
import {
  Eye,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
  Printer,
  FileText,
  Hash,
  User,
  Smartphone,
  Calendar,
  Clock,
  BadgeCheck,
  DollarSign,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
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

function getPageNumbers(current: number, total: number): (number | '...')[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | '...')[] = [];
  if (current <= 3) {
    pages.push(1, 2, 3, 4, '...');
  } else if (current >= total - 2) {
    pages.push('...', total - 3, total - 2, total - 1, total);
  } else {
    pages.push('...', current - 1, current, current + 1, '...');
  }
  return pages;
}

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
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center mb-3">
            <FileText className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">Sin presupuestos</p>
          <p className="text-xs text-muted-foreground mt-1">Ajusta los filtros o crea uno nuevo</p>
        </CardContent>
      </Card>
    );
  }

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <Card className="border shadow-sm overflow-hidden">
      <CardContent className="p-0">
        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[720px] text-xs">
            <thead>
              <tr className="border-b bg-card/80 backdrop-blur-sm">
                <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider">
                  <span className="flex items-center gap-1"><Hash size={12} /> ID</span>
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider">
                  <span className="flex items-center gap-1"><User size={12} /> Cliente</span>
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider">
                  <span className="flex items-center gap-1"><Smartphone size={12} /> Dispositivo</span>
                </th>
                <th className="hidden lg:table-cell px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider">
                  <span className="flex items-center gap-1"><Calendar size={12} /> Fecha</span>
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider">
                  <span className="flex items-center gap-1"><Clock size={12} /> Vigencia</span>
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider">
                  <span className="flex items-center gap-1"><BadgeCheck size={12} /> Estado</span>
                </th>
                <th className="px-3 py-2 text-right font-medium text-muted-foreground uppercase tracking-wider">
                  <span className="flex items-center justify-end gap-1"><DollarSign size={12} /> Total</span>
                </th>
                <th className="px-3 py-2 w-10 text-center font-medium text-muted-foreground uppercase tracking-wider">
                  <MoreHorizontal size={12} className="mx-auto" />
                </th>
              </tr>
            </thead>
            <tbody>
              {budgets.map((budget) => {
                const editable = canEdit(budget);
                return (
                  <tr
                    key={budget.id}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/40 transition-colors group"
                  >
                    <td className="px-3 py-2.5 font-mono text-[11px] font-medium text-muted-foreground max-w-[78px] truncate">
                      {budget.numero || budget.id.slice(0, 8)}
                    </td>
                    <td className="px-3 py-2.5 max-w-[128px]">
                      <p className="font-medium text-xs leading-none truncate">{budget.clientName}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{budget.clientPhone}</p>
                    </td>
                    <td className="px-3 py-2.5 max-w-[112px]">
                      <p className="font-medium text-xs truncate">{budget.device}</p>
                      {budget.issue && (
                        <p className="text-[11px] text-muted-foreground truncate max-w-[100px]" title={budget.issue}>
                          {budget.issue}
                        </p>
                      )}
                    </td>
                    <td className="hidden lg:table-cell px-3 py-2.5 whitespace-nowrap text-muted-foreground">
                      {format(budget.date, 'dd/MM/yy')}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="text-xs">{budget.vigenciaDias ?? 7}d</span>
                      {budget.fechaVencimiento && (
                        <p className={
                          budget.status === 'Pendiente' && budget.fechaVencimiento < new Date()
                            ? 'text-[11px] font-medium text-destructive'
                            : 'text-[11px] text-muted-foreground'
                        }>
                          {format(budget.fechaVencimiento, 'dd/MM/yy')}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge variant={getStatusBadge(budget.status)} size="sm">
                        {budget.status}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums">
                      {formatCurrency((budget.baseTotal ?? 0) * (1 + (budget.taxRatePorct ?? 0) / 100))}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="h-7 w-7 opacity-60 group-hover:opacity-100 transition"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem onClick={() => onView?.(budget.id)}>
                              <Eye className="h-3.5 w-3.5 mr-2" /> Ver detalle
                            </DropdownMenuItem>
                            {onPrint && (
                              <DropdownMenuItem onClick={() => onPrint(budget)}>
                                <Printer className="h-3.5 w-3.5 mr-2" /> PDF
                              </DropdownMenuItem>
                            )}
                            {editable && budget.sumaTotal !== false && onApprove && (
                              <DropdownMenuItem onClick={() => onApprove(budget.id)} className="text-emerald-600">
                                <CheckCircle className="h-3.5 w-3.5 mr-2" /> Aprobar
                              </DropdownMenuItem>
                            )}
                            {editable && onReject && (
                              <DropdownMenuItem onClick={() => onReject(budget.id)} className="text-destructive">
                                <XCircle className="h-3.5 w-3.5 mr-2" /> Rechazar
                              </DropdownMenuItem>
                            )}
                            {editable && onEdit && (
                              <DropdownMenuItem onClick={() => onEdit(budget.id)}>
                                <Pencil className="h-3.5 w-3.5 mr-2" /> Editar
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            {editable && onDelete && (
                              <DropdownMenuItem onClick={() => onDelete(budget.id)} className="text-destructive focus:text-destructive">
                                <Trash2 className="h-3.5 w-3.5 mr-2" /> Eliminar
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="grid gap-2 p-3 md:hidden">
          {budgets.map((budget) => {
            const editable = canEdit(budget);
            return (
              <div key={budget.id} className="rounded-xl border bg-card p-3 flex gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <StatusDot status={budget.status} />
                    <p className="font-medium text-xs leading-none truncate">{budget.clientName}</p>
                  </div>
                  <p className="font-mono text-[11px] font-semibold text-muted-foreground mb-1.5">
                    {budget.numero || budget.id.slice(0, 8)}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">{budget.device}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground">
                    <span>{format(budget.date, 'dd/MM/yy')}</span>
                    {budget.vigenciaDias && <span>{budget.vigenciaDias}d vigencia</span>}
                    <span className="font-mono font-semibold text-foreground">
                      {formatCurrency((budget.baseTotal ?? 0) * (1 + (budget.taxRatePorct ?? 0) / 100))}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => onView?.(budget.id)}>
                      <Eye className="h-3 w-3 mr-1" /> Ver
                    </Button>
                    {onPrint && (
                      <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => onPrint(budget)}>
                        <Printer className="h-3 w-3 mr-1" /> PDF
                      </Button>
                    )}
                    {editable && budget.sumaTotal !== false && onApprove && (
                      <Button variant="outline" size="sm" className="h-7 text-[10px] text-emerald-600 border-emerald-300 hover:bg-emerald-50" onClick={() => onApprove(budget.id)}>
                        <CheckCircle className="h-3 w-3 mr-1" /> Aprobar
                      </Button>
                    )}
                    {editable && onEdit && (
                      <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => onEdit(budget.id)}>
                        <Pencil className="h-3 w-3 mr-1" /> Editar
                      </Button>
                    )}
                    {editable && onDelete && (
                      <Button variant="outline" size="sm" className="h-7 text-[10px] text-destructive hover:text-destructive" onClick={() => onDelete(budget.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end justify-between shrink-0">
                  <Badge variant={getStatusBadge(budget.status)} size="sm" className="h-5 text-[10px] px-1.5 rounded-full border-0 shadow-none">
                    {budget.status}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination */}
        {totalFiltered <= itemsPerPage ? (
          <div className="px-4 py-2.5 border-t text-[11px] text-muted-foreground">
            {totalFiltered} resultado{totalFiltered !== 1 ? 's' : ''}
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-4 py-2.5 border-t bg-muted/20">
            <p className="text-[11px] text-muted-foreground">
              {(currentPage - 1) * itemsPerPage + 1}–
              {Math.min(currentPage * itemsPerPage, totalFiltered)} de {totalFiltered}
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                className="h-7 w-7 p-0"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              {pages.map((p, i) =>
                p === '...' ? (
                  <span key={`dots-${i}`} className="px-1 text-[11px] text-muted-foreground">...</span>
                ) : (
                  <Button
                    key={p}
                    variant={p === currentPage ? 'default' : 'outline'}
                    size="sm"
                    className="h-7 min-w-7 px-0 text-xs"
                    onClick={() => onPageChange(p)}
                  >
                    {p}
                  </Button>
                )
              )}
              <Button
                variant="outline"
                size="sm"
                className="h-7 w-7 p-0"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

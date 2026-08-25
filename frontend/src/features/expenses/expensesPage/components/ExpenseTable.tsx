import { Receipt, Plus, Pencil, Eye, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { getCategoryBadge, getStatusBadge, formatCurrencyARS } from '../constants';
import type { Expense } from '../types';

interface ExpenseTableProps {
  expenses: Expense[];
  onAddNew?: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  totalCount?: number;
  totalPages?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
}

export function ExpenseTable({ expenses, onAddNew, loading, error, onRetry, totalCount = 0, totalPages = 1, currentPage = 1, onPageChange }: ExpenseTableProps) {
  const navigate = useNavigate();

  if (loading && expenses.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" className="h-14 w-full rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-10 flex flex-col items-center justify-center text-center">
          <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
            <Receipt size={24} className="text-destructive" />
          </div>
          <p className="text-lg font-semibold text-foreground mb-1">Error al cargar los gastos</p>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-4">{error}</p>
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              Reintentar
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        {expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <div className="h-14 w-14 rounded-full bg-muted/50 flex items-center justify-center mb-4">
              <Receipt size={28} className="text-muted-foreground/60" />
            </div>
            <p className="text-lg font-semibold text-foreground mb-1">No hay gastos registrados</p>
            <p className="text-sm text-muted-foreground max-w-sm mb-4">
              Registrá tu primer gasto para comenzar a monitorear los costos del negocio.
            </p>
            <Button size="sm" onClick={onAddNew}>
              <Plus size={16} className="mr-1.5" />
              Nuevo gasto
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-muted/30">
                <tr className="border-b border-border">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Fecha</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Descripción</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Categoría</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Comprobante</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">Monto</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground text-center">Estado</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground text-center w-20"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {expenses.map(expense => (
                  <tr key={expense.id} className="hover:bg-muted/30 transition-colors group">
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">{expense.date}</td>
                    <td className="px-5 py-3.5 text-sm font-medium text-foreground">{expense.description}</td>
                    <td className="px-5 py-3.5 text-sm">
                      <Badge className={getCategoryBadge(expense.category).className}>
                        {getCategoryBadge(expense.category).label}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">
                      {expense.comprobanteUrl ? (
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs truncate max-w-[120px]">{expense.receiptNumber !== '—' ? expense.receiptNumber : 'Adjunto'}</span>
                          <a href={expense.comprobanteUrl} target="_blank" rel="noopener noreferrer"
                            className="text-primary hover:text-primary/80 transition-colors" title="Ver comprobante">
                            <Eye size={13} />
                          </a>
                          <a href={expense.comprobanteUrl} download
                            className="text-muted-foreground hover:text-foreground transition-colors" title="Descargar">
                            <Download size={13} />
                          </a>
                        </div>
                      ) : (
                        <span className="font-mono text-xs">{expense.receiptNumber}</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-foreground text-right">{formatCurrencyARS(expense.amount)}</td>
                    <td className="px-5 py-3.5 text-center">
                      <Badge className={getStatusBadge(expense.status).className}>
                        {getStatusBadge(expense.status).label}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon-sm" onClick={() => navigate(`/expenses/${expense.id}/edit`)}
                          className="h-7 w-7 text-muted-foreground hover:text-primary" title="Editar">
                          <Pencil size={13} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {expenses.length > 0 && (
          <div className="px-5 py-3 border-t border-border/50 flex items-center justify-between bg-muted/20">
            <p className="text-xs text-muted-foreground">
              Mostrando <span className="font-medium text-foreground">{(currentPage - 1) * 10 + 1}–{Math.min(currentPage * 10, totalCount)}</span> de <span className="font-medium text-foreground">{totalCount}</span> gastos
            </p>
            <div className="flex gap-1.5">
              <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => onPageChange?.(currentPage - 1)}
                className="h-8 px-3 text-xs">
                ← Anterior
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => onPageChange?.(currentPage + 1)}
                className="h-8 px-3 text-xs">
                Siguiente →
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

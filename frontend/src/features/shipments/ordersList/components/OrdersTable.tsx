import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Receipt, Eye, Pencil, Search } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { statusColors, formatCurrency } from '../constants';
import type { Order } from '../types';

interface OrdersTableProps {
  loading: boolean;
  orders: Order[];
  paginatedOrders: Order[];
  filteredOrders: Order[];
}

export function OrdersTable({ loading, orders, paginatedOrders, filteredOrders }: OrdersTableProps) {
  const navigate = useNavigate();

  return (
    <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border/40 bg-muted/30">
              <th className="text-left px-4 py-2.5 font-bold text-muted-foreground">Nº Orden</th>
              <th className="text-left px-4 py-2.5 font-bold text-muted-foreground">Proveedor</th>
              <th className="text-left px-4 py-2.5 font-bold text-muted-foreground hidden md:table-cell">Emisión</th>
              <th className="text-left px-4 py-2.5 font-bold text-muted-foreground hidden md:table-cell">Entrega</th>
              <th className="text-right px-4 py-2.5 font-bold text-muted-foreground">Total</th>
              <th className="text-center px-4 py-2.5 font-bold text-muted-foreground">Estado</th>
              <th className="text-right px-4 py-2.5 font-bold text-muted-foreground">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-border/30">
                  <td className="px-4 py-3"><Skeleton className="h-3.5 w-16" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-3.5 w-28" /></td>
                  <td className="px-4 py-3 hidden md:table-cell"><Skeleton className="h-3.5 w-20" /></td>
                  <td className="px-4 py-3 hidden md:table-cell"><Skeleton className="h-3.5 w-20" /></td>
                  <td className="px-4 py-3 text-right"><Skeleton className="h-3.5 w-16 ml-auto" /></td>
                  <td className="px-4 py-3 text-center"><Skeleton className="h-5 w-16 mx-auto rounded-full" /></td>
                  <td className="px-4 py-3 text-right"><Skeleton className="h-3.5 w-16 ml-auto" /></td>
                </tr>
              ))
            ) : filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="p-3 rounded-xl bg-muted/50">
                      <Receipt size={24} className="text-muted-foreground/40" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">Sin órdenes de compra</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Creá tu primera orden para comenzar</p>
                    </div>
                    <Button onClick={() => navigate('/providers/orders/add')} size="sm" className="h-8 text-xs mt-1">
                      Crear primera orden
                    </Button>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedOrders.map(order => (
                <tr key={order.id} className="border-b border-border/30 hover:bg-muted/30 transition-colors group">
                  <td className="px-4 py-2.5">
                    <span className="font-mono font-semibold text-foreground">{order.orderNumber}</span>
                  </td>
                  <td className="px-4 py-2.5 text-foreground">{order.provider}</td>
                  <td className="px-4 py-2.5 text-muted-foreground hidden md:table-cell">
                    {format(order.issueDate, 'dd/MM/yyyy')}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground hidden md:table-cell">
                    {format(order.deliveryDate, 'dd/MM/yyyy')}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-foreground">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <Badge className={`text-[10px] font-medium ${statusColors[order.status]}`}>{order.status}</Badge>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        title="Ver detalle"
                        onClick={() => navigate(`/providers/orders/${order.id}`)}
                      >
                        <Eye size={13} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        title="Editar"
                        onClick={() => navigate(`/providers/orders/edit/${order.id}`)}
                      >
                        <Pencil size={13} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

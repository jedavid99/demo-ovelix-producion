import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { purchaseOrdersApi, type PurchaseOrder, type OrderStatus } from '../../services/purchaseOrdersApi';
import { toast } from '@/shared/components/ui/use-toast';

export type { PurchaseOrder as Order };
export type { OrderStatus };

export interface OrderItem {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface StatusChange {
  status: string;
  date: Date;
  notes?: string;
}

export function useOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<PurchaseOrder | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [statusHistory, setStatusHistory] = useState<StatusChange[]>([]);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const fetchOrder = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await purchaseOrdersApi.getById(id);
      setOrder(data);
      setItems(data.items);
      setStatusHistory(data.statusHistory.map(sh => ({
        ...sh,
        date: new Date(sh.date),
      })));
    } catch {
      toast({ title: 'Error', description: 'No se pudo cargar la orden.', variant: 'destructive' });
      navigate('/providers/orders');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleMarkAsReceived = async () => {
    if (!order) return;
    try {
      await purchaseOrdersApi.update(order.id, { estado: 'recibida' });
      toast({ title: 'Orden recibida', description: 'La orden fue marcada como recibida.' });
      fetchOrder();
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Error al actualizar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    try {
      await purchaseOrdersApi.update(order.id, { estado: 'cancelada', motivo_cancelacion: 'Cancelada por el usuario' });
      toast({ title: 'Orden cancelada', description: 'La orden fue cancelada.' });
      setShowCancelDialog(false);
      fetchOrder();
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Error al cancelar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    }
  };

  const canEdit = !!(order && (order.status === 'Pendiente' || order.status === 'Enviada'));
  const canMarkAsReceived = !!(order && order.status === 'Enviada');
  const canCancel = !!(order && (order.status === 'Pendiente' || order.status === 'Enviada'));

  return {
    loading, order, items, statusHistory, showCancelDialog,
    setShowCancelDialog, handleMarkAsReceived, handleCancelOrder,
    canEdit, canMarkAsReceived, canCancel,
  };
}

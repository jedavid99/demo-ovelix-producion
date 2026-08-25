import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Pencil, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import type { Order } from '../types';

interface OrderActionsProps {
  order: Order;
  canEdit: boolean;
  canMarkAsReceived: boolean;
  canCancel: boolean;
  onMarkAsReceived: () => void;
  onCancelRequest: () => void;
}

export function OrderActions({ order, canEdit, canMarkAsReceived, canCancel, onMarkAsReceived, onCancelRequest }: OrderActionsProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-card border border-border/60 rounded-xl shadow-sm overflow-hidden"
    >
      <div className="px-5 pt-4 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary/10 text-primary text-[11px] font-black">4</div>
          <span className="text-xs font-bold tracking-tight text-foreground">Acciones</span>
        </div>
      </div>

      <div className="px-5 pb-5">
        <div className="flex flex-wrap gap-2">
          {canEdit && (
            <Button onClick={() => navigate(`/providers/orders/edit/${order.id}`)} size="sm" className="h-8 gap-1.5 text-xs font-medium">
              <Pencil size={12} /> Editar
            </Button>
          )}
          {canMarkAsReceived && (
            <Button onClick={onMarkAsReceived} size="sm" className="h-8 gap-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white">
              <CheckCircle size={12} /> Marcar recibida
            </Button>
          )}
          {canCancel && (
            <Button onClick={onCancelRequest} variant="destructive" size="sm" className="h-8 gap-1.5 text-xs font-medium">
              <XCircle size={12} /> Cancelar
            </Button>
          )}
          <Button onClick={() => navigate('/providers/orders')} variant="outline" size="sm" className="h-8 gap-1.5 text-xs font-medium">
            <ArrowLeft size={12} /> Listado
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

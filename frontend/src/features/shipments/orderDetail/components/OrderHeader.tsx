import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingCart, Pencil } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { statusColors } from '../constants';
import type { Order } from '../types';

interface OrderHeaderProps {
  order: Order;
}

export function OrderHeader({ order }: OrderHeaderProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="absolute inset-0 rounded-xl bg-primary/20 blur-md" />
          <div className="relative p-2 rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/25">
            <ShoppingCart size={16} strokeWidth={2.5} />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold tracking-tight text-foreground font-mono">{order.orderNumber}</h1>
            <Badge className={`text-[10px] font-medium ${statusColors[order.status]}`}>{order.status}</Badge>
          </div>
          <p className="text-xs text-muted-foreground">{order.provider}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => navigate('/providers/orders')} size="sm" className="h-8 gap-1.5 text-xs font-medium border-border/60">
          <ArrowLeft size={14} /> Volver
        </Button>
        {(order.status === 'Pendiente' || order.status === 'Enviada') && (
          <Button onClick={() => navigate(`/providers/orders/edit/${order.id}`)} size="sm" className="h-8 gap-1.5 text-xs font-medium shadow-sm">
            <Pencil size={13} /> Editar
          </Button>
        )}
      </div>
    </motion.div>
  );
}

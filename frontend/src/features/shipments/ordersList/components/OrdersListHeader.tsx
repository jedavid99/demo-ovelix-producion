import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Plus } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

export function OrdersListHeader() {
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
          <h1 className="text-base font-bold tracking-tight text-foreground">Órdenes de Compra</h1>
          <p className="text-xs text-muted-foreground">Gestioná los pedidos a proveedores y su estado</p>
        </div>
      </div>
      <Button onClick={() => navigate('/providers/orders/add')} size="sm" className="h-8 gap-1.5 text-xs font-medium shadow-sm">
        <Plus size={14} /> Nueva orden
      </Button>
    </motion.div>
  );
}

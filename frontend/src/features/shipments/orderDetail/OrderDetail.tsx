import { motion } from 'framer-motion';
import { useOrderDetail } from './hooks/useOrderDetail';
import { Loader2 } from 'lucide-react';
import { NotFoundState } from './components/NotFoundState';
import { OrderHeader } from './components/OrderHeader';
import { GeneralDataCard } from './components/GeneralDataCard';
import { ProductsTable } from './components/ProductsTable';
import { StatusTimeline } from './components/StatusTimeline';
import { OrderActions } from './components/OrderActions';
import { CancelDialog } from './components/CancelDialog';

const OrderDetail = () => {
  const {
    loading, order, items, statusHistory, showCancelDialog,
    setShowCancelDialog, handleMarkAsReceived, handleCancelOrder,
    canEdit, canMarkAsReceived, canCancel,
  } = useOrderDetail();

  if (loading) {
    return (
      <div className="min-h-screen bg-muted p-4 md:p-6">
        <div className="max-w-4xl mx-auto flex items-center justify-center py-20">
          <Loader2 size={20} className="animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!order) return <NotFoundState />;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-muted p-4 md:p-6"
    >
      <div className="max-w-4xl mx-auto space-y-4">
        <OrderHeader order={order} />
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <GeneralDataCard order={order} />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <ProductsTable items={items} total={order.total} />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <StatusTimeline history={statusHistory} />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <OrderActions
            order={order}
            canEdit={canEdit}
            canMarkAsReceived={canMarkAsReceived}
            canCancel={canCancel}
            onMarkAsReceived={handleMarkAsReceived}
            onCancelRequest={() => setShowCancelDialog(true)}
          />
        </motion.div>
        <CancelDialog
          open={showCancelDialog}
          onOpenChange={setShowCancelDialog}
          onConfirm={handleCancelOrder}
        />
      </div>
    </motion.div>
  );
};

export default OrderDetail;

import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingCart, Save, Loader2 } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useOrderForm } from '../hooks/useOrderForm';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { OrderDataCard } from '../components/OrderDataCard';
import { OrderItemsTable } from '../components/OrderItemsTable';
import { OrderSummary } from '../components/OrderSummary';

export default function OrderFormPage() {
  const {
    loading, saving, isEditing, errors, orderNumber, providerId, issueDate, deliveryDate, status, notes, items,
    subtotal, total, providers, products, ivaRate,
    setOrderNumber, setProviderId, setIssueDate, setDeliveryDate, setStatus, setNotes,
    addItem, removeItem, updateItem, handleSubmit, navigate,
  } = useOrderForm();

  if (loading) return <LoadingSkeleton />;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-muted p-4 md:p-6"
    >
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Header */}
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
              <h1 className="text-base font-bold tracking-tight text-foreground">
                {isEditing ? 'Editar orden de compra' : 'Nueva orden de compra'}
              </h1>
              <p className="text-xs text-muted-foreground">
                {isEditing ? 'Modificá los datos de la orden' : 'Completá los datos para crear la orden'}
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate('/providers/orders')} size="sm" className="h-8 gap-1.5 text-xs font-medium border-border/60">
            <ArrowLeft size={14} /> Volver
          </Button>
        </motion.div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
              <OrderDataCard
                orderNumber={orderNumber} providerId={providerId} issueDate={issueDate}
                deliveryDate={deliveryDate} status={status} notes={notes} errors={errors}
                providers={providers}
                onOrderNumberChange={setOrderNumber} onProviderChange={setProviderId}
                onIssueDateChange={setIssueDate} onDeliveryDateChange={setDeliveryDate}
                onStatusChange={setStatus} onNotesChange={setNotes}
              />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <OrderItemsTable items={items} products={products} errors={errors} onUpdateItem={updateItem} onRemoveItem={removeItem} onAddItem={addItem} />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <OrderSummary subtotal={subtotal} total={total} ivaRate={ivaRate} />
            </motion.div>

            {/* Sticky submit bar */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.3, ease: 'easeOut' }}
              className="sticky bottom-4 z-30 flex items-center justify-end gap-2 bg-card/80 backdrop-blur-md border border-border/50 rounded-xl px-4 py-3 shadow-lg"
            >
              <Button type="button" variant="outline" size="sm" onClick={() => navigate('/providers/orders')} disabled={saving} className="h-8 text-xs font-medium">
                Cancelar
              </Button>
              <Button type="submit" size="sm" disabled={saving} className="h-8 gap-1.5 text-xs font-medium shadow-sm">
                {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                {saving ? 'Guardando...' : 'Guardar orden'}
              </Button>
            </motion.div>
          </div>
        </form>
      </div>
    </motion.div>
  );
}

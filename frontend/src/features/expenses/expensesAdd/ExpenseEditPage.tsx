import { motion } from 'framer-motion';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useExpenseEdit } from './hooks/useExpenseEdit';
import { ExpensesAddHeader } from './components/ExpensesAddHeader';
import { AmountField } from './components/AmountField';
import { FormFields } from './components/FormFields';
import { FormActions } from './components/FormActions';

export default function ExpenseEditPage() {
  const {
    form, isLoading, isSaving, errors,
    handleChange, handleSubmit, navigate,
  } = useExpenseEdit();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border/50">
          <div className="max-w-2xl mx-auto px-4 h-14 flex items-center">
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
        </div>
        <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <ExpensesAddHeader onCancel={() => navigate('/expenses')} />

      <div className="max-w-2xl mx-auto px-4 pb-8">
        <form onSubmit={(e) => handleSubmit(e, null)} className="space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
          >
            <AmountField form={form} errors={errors} onChange={handleChange} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <FormFields form={form} errors={errors} onChange={handleChange} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
          >
            <FormActions isLoading={isSaving} onCancel={() => navigate('/expenses')} />
          </motion.div>
        </form>
      </div>
    </div>
  );
}

import { motion } from 'framer-motion';
import { useExpensesAdd } from './hooks/useExpensesAdd';
import { ExpensesAddHeader } from './components/ExpensesAddHeader';
import { AmountField } from './components/AmountField';
import { FormFields } from './components/FormFields';
import { FileUpload } from './components/FileUpload';
import { FormActions } from './components/FormActions';

export default function ExpensesAdd() {
  const {
    form, file, isLoading, errors,
    handleChange, handleFileChange, handleSubmit, navigate, setFile,
  } = useExpensesAdd();

  return (
    <div className="min-h-screen bg-background">
      <ExpensesAddHeader onCancel={() => navigate('/expenses')} />

      <div className="max-w-2xl mx-auto px-4 pb-8">
        <form onSubmit={handleSubmit} className="space-y-5">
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
            <FileUpload file={file} onFileChange={handleFileChange} onClear={() => setFile(null)} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <FormActions isLoading={isLoading} onCancel={() => navigate('/expenses')} />
          </motion.div>
        </form>
      </div>
    </div>
  );
}

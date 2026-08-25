import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Receipt, ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

export function NotFoundState() {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-muted p-4 md:p-6"
    >
      <div className="max-w-4xl mx-auto">
        <div className="bg-card rounded-xl border border-border/60 shadow-sm py-16 text-center">
          <div className="flex flex-col items-center gap-3">
            <div className="p-3 rounded-xl bg-muted/50">
              <Receipt size={24} className="text-muted-foreground/40" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Orden no encontrada</p>
              <p className="text-xs text-muted-foreground mt-0.5">La orden que buscás no existe o fue eliminada</p>
            </div>
            <Button onClick={() => navigate('/providers/orders')} size="sm" className="h-8 gap-1.5 text-xs mt-1">
              <ArrowLeft size={12} /> Volver al listado
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

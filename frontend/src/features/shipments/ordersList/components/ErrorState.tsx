import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface ErrorStateProps {
  onRetry: () => void;
}

export function ErrorState({ onRetry }: ErrorStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-muted p-4 md:p-6"
    >
      <div className="max-w-7xl mx-auto">
        <div className="bg-card rounded-xl border border-border/60 shadow-sm py-16 text-center">
          <div className="flex flex-col items-center gap-3">
            <div className="p-3 rounded-xl bg-destructive/10">
              <AlertTriangle size={24} className="text-destructive" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Error al cargar las órdenes</p>
              <p className="text-xs text-muted-foreground mt-0.5">Hubo un problema al obtener los datos</p>
            </div>
            <Button onClick={onRetry} size="sm" className="h-8 text-xs mt-1">
              Reintentar
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

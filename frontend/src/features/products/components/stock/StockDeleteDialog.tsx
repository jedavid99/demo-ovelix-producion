import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  productName: string;
  isDeleting?: boolean;
}

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: {
    opacity: 1, scale: 1, y: 0,
    transition: { type: 'spring', stiffness: 400, damping: 25, mass: 0.8 },
  },
  exit: {
    opacity: 0, scale: 0.95, y: 10,
    transition: { duration: 0.15, ease: 'easeIn' },
  },
};

export function StockDeleteDialog({ open, onClose, onConfirm, productName, isDeleting }: Props) {
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
          />
          <motion.div
            className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl p-6 space-y-5"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-destructive/10 shrink-0">
                <AlertTriangle size={22} className="text-destructive" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-foreground">Eliminar producto</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  ¿Estás seguro de eliminar <strong className="text-foreground">"{productName}"</strong>? Esta acción no se puede deshacer.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <Button variant="outline" size="sm" onClick={onClose} disabled={isDeleting} className="h-9 text-xs font-medium border-border/60">
                Cancelar
              </Button>
              <Button variant="destructive" size="sm" onClick={onConfirm} disabled={isDeleting} className="h-9 gap-1.5 text-xs font-medium">
                <Trash2 size={14} /> {isDeleting ? 'Eliminando...' : 'Eliminar'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

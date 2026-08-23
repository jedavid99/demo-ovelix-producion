import { motion } from 'framer-motion';
import { Download, Upload, Plus, Package, RefreshCw } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface StockHeaderProps {
  onNavigateAdd: () => void;
  onExport: () => void;
  onImport: () => void;
  onReload: () => void;
}

export const StockHeader = ({ onNavigateAdd, onExport, onImport, onReload }: StockHeaderProps) => (
  <motion.div
    initial={{ opacity: 0, y: -8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, ease: 'easeOut' }}
    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
  >
    <div className="flex items-center gap-3">
      <div className="p-2.5 rounded-xl bg-primary/10">
        <Package size={22} className="text-primary" />
      </div>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Inventario</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Gestiona tu stock de productos y repuestos</p>
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" onClick={onReload} className="h-9 gap-1.5 text-xs font-medium border-border/60">
        <RefreshCw size={14} /> Recargar
      </Button>
      <Button variant="outline" size="sm" onClick={onImport} className="h-9 gap-1.5 text-xs font-medium border-border/60">
        <Upload size={14} /> Importar
      </Button>
      <Button variant="outline" size="sm" onClick={onExport} className="h-9 gap-1.5 text-xs font-medium border-border/60">
        <Download size={14} /> Exportar
      </Button>
      <Button size="sm" onClick={onNavigateAdd} className="h-9 gap-1.5 text-xs font-medium shadow-sm">
        <Plus size={14} /> Agregar
      </Button>
    </div>
  </motion.div>
);

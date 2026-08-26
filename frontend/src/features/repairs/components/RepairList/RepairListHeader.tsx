import { Plus, ScanLine } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface RepairListHeaderProps {
  onNewRepair: () => void;
}

export const RepairListHeader: React.FC<RepairListHeaderProps> = ({ onNewRepair }) => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary mb-1">Operación · Taller</p>
        <h1 className="text-[22px] font-bold tracking-tight text-foreground leading-none">Reparaciones</h1>
        <p className="text-[13px] text-muted-foreground mt-1">Tickets activos, diagnósticos y entregas — todo en un lugar</p>
      </div>
      <div className="flex gap-2 shrink-0">
        <Button onClick={() => navigate('/reparaciones/qr-scanner')} variant="outline" size="sm" className="h-8 text-xs">
          <ScanLine size={14} className="mr-1.5" />
          Escanear QR
        </Button>
        <Button onClick={onNewRepair} size="sm" className="h-8 text-xs shadow-sm">
          <Plus size={14} className="mr-1.5" />
          Nueva reparación
        </Button>
      </div>
    </div>
  );
};

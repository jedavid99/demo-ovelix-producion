import { User, Phone, Hash } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { ChevronRight } from 'lucide-react';
import type { CustomerInfo } from '../../types/sales/sales.types';

interface CustomerInfoFormProps {
  customerInfo: CustomerInfo;
  onUpdate: (info: CustomerInfo) => void;
  onBack: () => void;
  onContinue: () => void;
}

export const CustomerInfoForm = ({ customerInfo, onUpdate, onBack, onContinue }: CustomerInfoFormProps) => (
  <div className="max-w-md mx-auto space-y-6">
    <h2 className="text-2xl font-bold text-foreground">Información del cliente</h2>
    <Card>
      <CardContent className="p-6 space-y-5">
        <div>
          <label htmlFor="ci-dni" className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Hash size={16} /> DNI
          </label>
          <input
            id="ci-dni"
            type="text"
            value={customerInfo.dni}
            onChange={(e) => onUpdate({ ...customerInfo, dni: e.target.value })}
            className="w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
            placeholder="Número de DNI"
          />
        </div>
        <div>
          <label htmlFor="ci-nombre" className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <User size={16} /> Nombre y apellido
          </label>
          <input
            id="ci-nombre"
            type="text"
            value={customerInfo.nombre}
            onChange={(e) => onUpdate({ ...customerInfo, nombre: e.target.value })}
            className="w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
            placeholder="Nombre y apellido"
          />
        </div>
        <div>
          <label htmlFor="ci-telefono" className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Phone size={16} /> Teléfono <span className="text-xs text-muted-foreground font-normal">(opcional)</span>
          </label>
          <input
            id="ci-telefono"
            type="tel"
            value={customerInfo.telefono}
            onChange={(e) => onUpdate({ ...customerInfo, telefono: e.target.value })}
            className="w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
            placeholder="Número de teléfono"
          />
        </div>
      </CardContent>
    </Card>
    <div className="flex gap-3 justify-end">
      <Button onClick={onBack} variant="outline">Atrás</Button>
      <Button onClick={onContinue} disabled={!customerInfo.dni || !customerInfo.nombre}>
        Continuar al pago <ChevronRight size={16} className="ml-2" />
      </Button>
    </div>
  </div>
);

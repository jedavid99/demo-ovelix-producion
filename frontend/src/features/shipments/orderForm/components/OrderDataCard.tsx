import { motion } from 'framer-motion';
import { FileText, Truck, Calendar, StickyNote } from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { ORDER_STATUSES } from '../constants';
import type { OrderProvider } from '../../services/purchaseOrdersApi';

interface OrderDataCardProps {
  orderNumber: string;
  providerId: string;
  issueDate: string;
  deliveryDate: string;
  status: string;
  notes: string;
  errors: Record<string, string>;
  providers: OrderProvider[];
  onOrderNumberChange: (v: string) => void;
  onProviderChange: (v: string) => void;
  onIssueDateChange: (v: string) => void;
  onDeliveryDateChange: (v: string) => void;
  onStatusChange: (v: string) => void;
  onNotesChange: (v: string) => void;
}

export function OrderDataCard({
  orderNumber, providerId, issueDate, deliveryDate, status, notes, errors, providers,
  onOrderNumberChange, onProviderChange, onIssueDateChange, onDeliveryDateChange,
  onStatusChange, onNotesChange,
}: OrderDataCardProps) {
  return (
    <div className="bg-card border border-border/60 rounded-xl shadow-sm overflow-hidden">
      {/* Section header */}
      <div className="flex items-center gap-2.5 px-5 pt-4 pb-2">
        <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary/10 text-primary text-[11px] font-black">1</div>
        <FileText size={14} className="text-muted-foreground" />
        <span className="text-xs font-bold tracking-tight text-foreground">Datos de la orden</span>
      </div>

      <div className="px-5 pb-5 space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* Order number - auto-generated display */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground">Nº Orden</Label>
            <div className="h-8 px-2.5 rounded-lg border border-border/50 bg-muted/30 flex items-center text-xs font-mono text-muted-foreground italic">
              Se genera automáticamente
            </div>
          </div>

          {/* Provider */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground">Proveedor *</Label>
            <Select value={providerId} onValueChange={onProviderChange}>
              <SelectTrigger className={`h-8 text-xs ${errors.providerId ? 'border-destructive ring-1 ring-destructive/20' : ''}`}>
                <SelectValue placeholder="Seleccionar..." />
              </SelectTrigger>
              <SelectContent>
                {providers.length === 0 ? (
                  <SelectItem value="none" disabled>Cargando proveedores...</SelectItem>
                ) : (
                  providers.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {errors.providerId && <p className="text-[10px] text-destructive">{errors.providerId}</p>}
          </div>

          {/* Issue date */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground">Fecha emisión</Label>
            <div className="relative">
              <Calendar size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="date"
                value={issueDate}
                onChange={e => onIssueDateChange(e.target.value)}
                className="h-8 text-xs pl-7"
              />
            </div>
          </div>

          {/* Delivery date */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground">Fecha entrega *</Label>
            <div className="relative">
              <Truck size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="date"
                value={deliveryDate}
                onChange={e => onDeliveryDateChange(e.target.value)}
                className={`h-8 text-xs pl-7 ${errors.deliveryDate ? 'border-destructive ring-1 ring-destructive/20' : ''}`}
              />
            </div>
            {errors.deliveryDate && <p className="text-[10px] text-destructive">{errors.deliveryDate}</p>}
          </div>
        </div>

        {/* Status + Notes row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground">Estado</Label>
            <Select value={status} onValueChange={onStatusChange}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ORDER_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-2 space-y-1">
            <Label className="text-[10px] font-bold text-muted-foreground">Notas</Label>
            <div className="relative">
              <StickyNote size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={notes}
                onChange={e => onNotesChange(e.target.value)}
                placeholder="Observaciones..."
                className="h-8 text-xs pl-7"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

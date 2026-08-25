import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Calendar, Truck, CheckCircle, Building2, StickyNote } from 'lucide-react';
import type { Order } from '../types';

interface GeneralDataCardProps {
  order: Order;
}

export function GeneralDataCard({ order }: GeneralDataCardProps) {
  return (
    <div className="bg-card border border-border/60 rounded-xl shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 px-5 pt-4 pb-2">
        <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary/10 text-primary text-[11px] font-black">1</div>
        <span className="text-xs font-bold tracking-tight text-foreground">Datos de la orden</span>
      </div>

      <div className="px-5 pb-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <DataCell
            icon={<Calendar size={12} />}
            label="Emisión"
            value={format(new Date(order.issueDate), 'dd/MM/yyyy')}
            color="text-blue-600"
            bg="bg-blue-500/10"
          />
          <DataCell
            icon={<Truck size={12} />}
            label="Entrega estimada"
            value={order.deliveryDate ? format(new Date(order.deliveryDate), 'dd/MM/yyyy') : '—'}
            color="text-amber-600"
            bg="bg-amber-500/10"
          />
          {order.actualDeliveryDate && (
            <DataCell
              icon={<CheckCircle size={12} />}
              label="Entrega real"
              value={format(new Date(order.actualDeliveryDate), 'dd/MM/yyyy')}
              color="text-emerald-600"
              bg="bg-emerald-500/10"
            />
          )}
          <DataCell
            icon={<Building2 size={12} />}
            label="Proveedor"
            value={order.provider}
            color="text-violet-600"
            bg="bg-violet-500/10"
          />
        </div>

        {order.notes && (
          <div className="mt-3 bg-muted/30 border border-border/40 rounded-lg px-3 py-2.5">
            <div className="flex items-center gap-1.5 mb-1">
              <StickyNote size={10} className="text-muted-foreground" />
              <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Notas</span>
            </div>
            <p className="text-xs text-foreground">{order.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DataCell({ icon, label, value, color, bg }: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  bg: string;
}) {
  return (
    <div className="bg-muted/30 border border-border/40 rounded-lg px-3 py-2.5">
      <div className="flex items-center gap-1.5 mb-1">
        <div className={`p-1 rounded-md ${bg}`}>{icon}</div>
        <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{label}</span>
      </div>
      <p className="text-xs font-semibold text-foreground truncate">{value}</p>
    </div>
  );
}

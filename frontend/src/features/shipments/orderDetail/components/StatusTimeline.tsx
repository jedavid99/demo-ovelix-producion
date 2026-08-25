import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import type { StatusChange } from '../types';

interface StatusTimelineProps {
  history: StatusChange[];
}

const statusDotColors: Record<string, string> = {
  'Pendiente': 'bg-amber-500',
  'Enviada': 'bg-blue-500',
  'Recibida': 'bg-emerald-500',
  'Cancelada': 'bg-red-500',
};

export function StatusTimeline({ history }: StatusTimelineProps) {
  if (history.length === 0) return null;

  return (
    <div className="bg-card border border-border/60 rounded-xl shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 px-5 pt-4 pb-2">
        <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary/10 text-primary text-[11px] font-black">3</div>
        <Clock size={14} className="text-muted-foreground" />
        <span className="text-xs font-bold tracking-tight text-foreground">Historial de estados</span>
      </div>

      <div className="px-5 pb-5">
        <div className="bg-muted/30 border border-border/40 rounded-lg px-4 py-3">
          <div className="space-y-0">
            {history.map((change, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex gap-3"
              >
                {/* Dot + line */}
                <div className="flex flex-col items-center">
                  <div className={`w-2.5 h-2.5 rounded-full mt-1 ${statusDotColors[change.status] || 'bg-muted-foreground'}`} />
                  {index < history.length - 1 && (
                    <div className="w-px flex-1 bg-border/60 my-1" />
                  )}
                </div>

                {/* Content */}
                <div className="pb-4 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">{change.status}</span>
                    <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                      {format(change.date, 'dd/MM/yy HH:mm')}
                    </span>
                  </div>
                  {change.notes && (
                    <p className="text-[10px] text-muted-foreground mt-0.5">{change.notes}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

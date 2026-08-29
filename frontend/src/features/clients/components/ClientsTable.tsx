import { memo } from 'react';
import { Eye, Edit, PowerOff, Power, Trash2, User, Hash, Phone } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import type { Client } from '../types/clients.types';

interface ClientsTableProps {
  data: Client[];
  onView: (client: Client) => void;
  onEdit: (client: Client) => void;
  onDeactivate: (client: Client) => void;
  onDelete: (client: Client) => void;
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join('') || '?';
}

const ClientsTable = memo(function ClientsTable({ data, onView, onEdit, onDeactivate, onDelete }: ClientsTableProps) {
  return (
  <div className="border rounded-xl bg-card overflow-hidden shadow-sm">
    {/* Desktop table */}
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full">
        <thead className="bg-muted/40 border-b">
          <tr className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground">
            <th className="px-4 py-2.5 text-left"><span className="inline-flex items-center gap-1.5"><User size={12} /> Cliente</span></th>
            <th className="px-4 py-2.5 text-left"><span className="inline-flex items-center gap-1.5"><Hash size={12} /> DNI</span></th>
            <th className="px-4 py-2.5 text-left"><span className="inline-flex items-center gap-1.5"><Phone size={12} /> Teléfono</span></th>
            <th className="px-4 py-2.5 text-left">Alta</th>
            <th className="px-4 py-2.5 text-left">Estado</th>
            <th className="px-4 py-2.5 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {data.map(row => {
            const isActive = row.estado === 'activo';
            return (
              <tr key={row.id} className={`hover:bg-muted/30 transition-colors border-l-4 ${isActive ? 'border-l-emerald-500' : 'border-l-amber-500'}`}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${isActive ? 'bg-primary/10 text-primary' : 'bg-amber-500/10 text-amber-700'}`}>
                      {initials(row.nombre_completo || '')}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-none truncate max-w-[180px]">{row.nombre_completo || 'Sin nombre'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm font-mono text-xs">{row.dni || '—'}</td>
                <td className="px-4 py-3 text-sm font-mono text-xs">{row.telefono || '—'}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{row.fecha_registro ? new Date(row.fecha_registro).toLocaleDateString('es-AR') : '—'}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium border ${isActive ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300' : 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-300'}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    {isActive ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => onView(row)} className="h-7 w-7 rounded-md hover:bg-muted flex items-center justify-center" aria-label="Ver ficha"><Eye size={14} className="text-muted-foreground" /></button>
                    <button onClick={() => onEdit(row)} className="h-7 w-7 rounded-md hover:bg-muted flex items-center justify-center" aria-label="Editar"><Edit size={14} className="text-muted-foreground" /></button>
                    <button onClick={() => onDeactivate(row)} className="h-7 w-7 rounded-md hover:bg-muted flex items-center justify-center" aria-label={isActive ? 'Inactivar' : 'Activar'}>
                      {isActive ? <PowerOff size={14} className="text-amber-600" /> : <Power size={14} className="text-emerald-600" />}
                    </button>
                    <button onClick={() => onDelete(row)} className="h-7 w-7 rounded-md hover:bg-destructive/10 flex items-center justify-center" aria-label="Eliminar"><Trash2 size={14} className="text-destructive" /></button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    {/* Mobile cards */}
    <div className="md:hidden divide-y">
      {data.map(row => {
        const isActive = row.estado === 'activo';
        return (
          <div key={row.id} className={`p-3 flex gap-3 border-l-4 ${isActive ? 'border-l-emerald-500' : 'border-l-amber-500'}`}>
            <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${isActive ? 'bg-primary/10 text-primary' : 'bg-amber-500/10 text-amber-700'}`}>{initials(row.nombre_completo || '')}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium leading-none truncate">{row.nombre_completo}</p>
              <p className="text-xs text-muted-foreground truncate">{row.telefono || '—'} · {row.dni || '—'}</p>
              <div className="mt-1 flex gap-1">
                <button onClick={() => onView(row)} className="text-xs px-2 py-1 rounded-md border bg-background">Ver</button>
                <button onClick={() => onEdit(row)} className="text-xs px-2 py-1 rounded-md border bg-background">Editar</button>
              </div>
            </div>
            <Badge variant={isActive ? 'success' : 'secondary'} className="h-5 self-start text-[11px]">{isActive ? 'Activo' : 'Inactivo'}</Badge>
          </div>
        );
      })}
    </div>
  </div>
  );
});

export { ClientsTable };
export default ClientsTable;

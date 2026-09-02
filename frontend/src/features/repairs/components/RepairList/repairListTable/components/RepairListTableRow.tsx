import { useState } from 'react';
import { Eye, Edit, FileText, Trash2, Printer, MoreHorizontal, AlertCircle, Camera, CheckCircle } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/shared/components/ui/dropdown-menu';
import { getPriorityBadge } from '../../RepairList.types';
import type { Repair } from '../../RepairList.types';
import { getEstadoConfig } from '@/config/estadosReparacion.config';

interface RepairListTableRowProps {
  repair: Repair;
  onPreview: (id: string) => void;
  onEdit: (id: string) => void;
  onPDF: (id: string) => void;
  onThermalPrint: (id: string) => void;
  onDelete: (id: string) => void;
  onEvidencias: (id: string) => void;
}

export function RepairListTableRow({ repair, onPreview, onEdit, onPDF, onThermalPrint, onDelete, onEvidencias }: RepairListTableRowProps) {
  const [open, setOpen] = useState(false);
  const config = getEstadoConfig(repair.estado);
  const priorityStyle = getPriorityBadge(repair.prioridad);
  const diag = (repair.diagnosis || (repair as any).diagnostico || '').trim();
  return (
    <tr className="hover:bg-muted/40 transition-colors group">
      <td className="px-3 py-2.5 font-mono text-[11px] font-medium text-muted-foreground max-w-[78px] truncate" title={repair.numero_reparacion || repair.id}>
        {repair.numero_reparacion || repair.id.slice(0, 8)}
      </td>
      <td className="px-3 py-2.5 max-w-[130px]">
        <div className="font-medium text-xs leading-none truncate" title={repair.cliente_nombre || '—'}>{repair.cliente_nombre || '—'}</div>
        <div className="text-[11px] text-muted-foreground truncate">{repair.dni ? `DNI ${repair.dni}` : '—'}</div>
      </td>
      <td className="px-3 py-2.5 max-w-[120px]">
        <div className="font-medium text-xs truncate" title={repair.modelo || '—'}>{repair.modelo || '—'}</div>
        <div className="text-[11px] text-muted-foreground truncate">{repair.marca || '—'}</div>
      </td>
      <td className="hidden md:table-cell px-3 py-2.5 text-muted-foreground truncate max-w-[100px]">{repair.categoria_dispositivo || '—'}</td>
      <td className="px-3 py-2.5 text-muted-foreground max-w-[140px]">
        <span className="line-clamp-1" title={repair.problema_reportado || '—'}>{repair.problema_reportado || '—'}</span>
      </td>
      <td className="hidden lg:table-cell px-3 py-2.5 max-w-[140px]">
        {diag ? (
          <span className="line-clamp-1 text-muted-foreground" title={diag}>{diag}</span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">Por diagnosticar</span>
        )}
      </td>
      <td className="px-3 py-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border" style={{ backgroundColor: config.bgColor, color: config.textColor, borderColor: config.color + '33' }}>
          <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: config.color }} />
          {config.label}
        </span>
      </td>
      <td className="hidden sm:table-cell px-3 py-2.5">
        <Badge variant="outline" className={`${priorityStyle.bg} ${priorityStyle.text} ${priorityStyle.border} border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap`}>
          <span className="flex items-center gap-1">
            <AlertCircle className="w-2.5 h-2.5" />
            {priorityStyle.label}
          </span>
        </Badge>
      </td>
      <td className="hidden md:table-cell px-3 py-2.5 text-right font-medium text-xs">
        {repair.total_reparacion ? `$${Number(repair.total_reparacion).toLocaleString('es-AR', { minimumFractionDigits: 2 })}` : '—'}
      </td>
      <td className="hidden md:table-cell px-3 py-2.5 text-center">
        {repair.pagado ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle className="w-2.5 h-2.5" /> Sí
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:text-red-300">
            No
          </span>
        )}
      </td>
      <td className="px-3 py-2.5 text-right">
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <button className="inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent opacity-60 group-hover:opacity-100 transition" aria-label="Acciones">
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 text-xs">
            <DropdownMenuItem onClick={() => onPreview(repair.id)}><Eye className="mr-2 h-3.5 w-3.5" /> Ver detalle</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEvidencias(repair.id)}><Camera className="mr-2 h-3.5 w-3.5" /> Evidencias</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(repair.id)}><Edit className="mr-2 h-3.5 w-3.5" /> Editar</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onPDF(repair.id)}><FileText className="mr-2 h-3.5 w-3.5" /> PDF orden</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onThermalPrint(repair.id)}><Printer className="mr-2 h-3.5 w-3.5" /> Etiqueta térmica</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onDelete(repair.id)} className="text-destructive focus:text-destructive"><Trash2 className="mr-2 h-3.5 w-3.5" /> Eliminar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  );
}

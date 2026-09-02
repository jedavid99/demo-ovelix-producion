import { Card, CardContent } from '@/shared/components/ui/card';
import type { Repair } from '../RepairList.types';
import { LoadingState } from '@/shared/components/async/LoadingState';
import { EmptyState } from '@/shared/components/async/EmptyState';
import { ErrorState } from '@/shared/components/async/ErrorState';
import { RepairListTableHeader } from './components/RepairListTableHeader';
import { RepairListTableRow } from './components/RepairListTableRow';
import { RepairListTablePagination } from './components/RepairListTablePagination';
import { Wrench, CheckCircle } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { getEstadoConfig } from '@/config/estadosReparacion.config';
import { getPriorityBadge } from '../RepairList.types';
import { PAGE_SIZE } from '@/features/repairs/constants/repairs.constants';

interface RepairListTableProps {
  loading: boolean;
  error?: string | null;
  onRetry?: () => void;
  paginatedRepairs: Repair[];
  currentPage: number;
  totalPages: number;
  totalFiltered: number;
  onPreview: (repairId: string) => void;
  onEdit: (repairId: string) => void;
  onPDF: (repairId: string) => void;
  onThermalPrint: (repairId: string) => void;
  onDelete: (repairId: string) => void;
  onEvidencias: (repairId: string) => void;
  onPageChange: (page: number) => void;
}

function MobileCard({ repair, onPreview, onEdit, onPDF, onThermalPrint, onDelete, onEvidencias }: {
  repair: Repair;
  onPreview: (id: string) => void;
  onEdit: (id: string) => void;
  onPDF: (id: string) => void;
  onThermalPrint: (id: string) => void;
  onDelete: (id: string) => void;
  onEvidencias: (id: string) => void;
}) {
  const cfg = getEstadoConfig(repair.estado);
  const pri = getPriorityBadge(repair.prioridad);
  return (
    <div className="rounded-xl border bg-card p-3 flex gap-3">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-mono text-xs font-semibold">{repair.numero_reparacion || repair.id.slice(0, 8)}</span>
          <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold border" style={{ backgroundColor: cfg.bgColor, color: cfg.textColor, borderColor: cfg.color + '33' }}>
            <span className="h-1 w-1 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.color }} />
            {cfg.label}
          </span>
          <Badge variant="outline" className={`${pri.bg} ${pri.text} ${pri.border} text-[10px] h-5 px-1.5`}>{pri.label}</Badge>
        </div>
        <p className="text-sm font-medium leading-none truncate">{repair.cliente_nombre || '—'}</p>
        <p className="text-xs text-muted-foreground truncate">{[repair.marca, repair.modelo].filter(Boolean).join(' ') || repair.dispositivo || '—'} · {repair.problema_reportado?.slice(0, 48) || 'Sin descripción'}</p>
        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          {repair.total_reparacion ? (
            <span className="text-xs font-semibold text-primary">${Number(repair.total_reparacion).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
          ) : null}
          {repair.pagado !== undefined && (
            <span className={`inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${repair.pagado ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              <CheckCircle className="w-2.5 h-2.5" /> {repair.pagado ? 'Pagado' : 'No pagado'}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => onPreview(repair.id)}>Ver</Button>
          <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => onEdit(repair.id)}>Editar</Button>
          <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => onPDF(repair.id)}>PDF</Button>
        </div>
      </div>
    </div>
  );
}

export function RepairListTable(props: RepairListTableProps) {
  const { loading, error, onRetry, paginatedRepairs, currentPage, totalPages, totalFiltered, onPreview, onEdit, onPDF, onThermalPrint, onDelete, onEvidencias, onPageChange } = props;
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (paginatedRepairs.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center">
          <div className="mx-auto w-10 h-10 rounded-xl bg-muted flex items-center justify-center mb-3"><Wrench className="h-5 w-5 text-muted-foreground" /></div>
          <p className="text-sm font-medium">Sin reparaciones</p>
          <p className="text-xs text-muted-foreground mt-1">Ajustá los filtros o creá una nueva reparación</p>
        </CardContent>
      </Card>
    );
  }

  const actions = { onPreview, onEdit, onPDF, onThermalPrint, onDelete, onEvidencias };

  return (
    <Card className="border shadow-sm overflow-hidden">
      <CardContent className="p-0">
        {/* Móvil: cards */}
        <div className="grid gap-2 p-3 md:hidden">
          {paginatedRepairs.map((r) => (
            <MobileCard key={r.id} repair={r} onPreview={onPreview} onEdit={onEdit} onPDF={onPDF} onThermalPrint={onThermalPrint} onDelete={onDelete} onEvidencias={onEvidencias} />
          ))}
        </div>
        {/* Desktop: tabla */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[720px] text-xs">
            <RepairListTableHeader />
            <tbody className="divide-y divide-border/60">
              {paginatedRepairs.map((repair) => (
                <RepairListTableRow key={repair.id} repair={repair} {...actions} />
              ))}
            </tbody>
          </table>
        </div>
        <RepairListTablePagination currentPage={currentPage} totalPages={totalPages} totalFiltered={totalFiltered} pageSize={PAGE_SIZE} onPageChange={onPageChange} />
      </CardContent>
    </Card>
  );
}

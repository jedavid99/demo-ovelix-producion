import { getCategoryLabel } from '../constants';

export const CATEGORY_BADGE_CLASSES: Record<string, string> = {
  repuestos: 'bg-blue-100 text-blue-700 border-blue-200',
  servicios: 'bg-purple-100 text-purple-700 border-purple-200',
  alquiler: 'bg-rose-100 text-rose-700 border-rose-200',
  salarios: 'bg-amber-100 text-amber-700 border-amber-200',
  marketing: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  impuestos: 'bg-orange-100 text-orange-700 border-orange-200',
  transporte: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  otros: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const CATEGORY_DOT_COLORS: Record<string, string> = {
  repuestos: 'bg-blue-500',
  servicios: 'bg-purple-500',
  alquiler: 'bg-rose-500',
  salarios: 'bg-amber-500',
  marketing: 'bg-cyan-500',
  impuestos: 'bg-orange-500',
  transporte: 'bg-indigo-500',
  otros: 'bg-slate-400',
};

export function getCategoryBadgeClass(category: string): string {
  return CATEGORY_BADGE_CLASSES[category] || 'bg-slate-100 text-slate-700 border-slate-200';
}

export function getCategoryBadge(category: string) {
  const label = getCategoryLabel(category);
  return { label, className: getCategoryBadgeClass(category) };
}

export function getStatusBadge(status: string) {
  switch (status) {
    case 'Pagado':
      return { label: 'Pagado', className: 'bg-green-100 text-green-700 border-green-200' };
    case 'Pendiente':
      return { label: 'Pendiente', className: 'bg-amber-100 text-amber-700 border-amber-200' };
    case 'Anulado':
      return { label: 'Anulado', className: 'bg-red-100 text-red-700 border-red-200' };
    default:
      return { label: status, className: 'bg-slate-100 text-slate-700 border-slate-200' };
  }
}

export function formatCurrencyARS(amount: number): string {
  return amount.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 2 });
}

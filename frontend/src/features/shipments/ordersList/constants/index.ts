import type { OrderStatus } from '../types';

export const statusColors: Record<OrderStatus, string> = {
  'Pendiente': 'bg-amber-500/10 text-amber-600 border border-amber-500/20',
  'Enviada': 'bg-blue-500/10 text-blue-600 border border-blue-500/20',
  'Recibida': 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20',
  'Cancelada': 'bg-red-500/10 text-red-600 border border-red-500/20',
};

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(value);
};

export const STATUS_FILTERS = ['Todas', 'Pendiente', 'Enviada', 'Recibida', 'Cancelada'] as const;

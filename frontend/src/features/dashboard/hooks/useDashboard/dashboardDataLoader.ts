import { dashboardApi } from '../../services/dashboardApi';
import {
  calculateStats, calculateRepairStates, getRecentRepairs,
  calculateSalesData, getPendingDeliveries, getStockAlerts, getRecentClients,
  calculateKpiTrends, getTopDevices, calculateSalesBreakdown,
} from './dashboardCalculations';
import { getEstadoConfig } from '@/config/estadosReparacion.config';

const TIMEOUT_MS = 15000;

function withTimeout<T>(promise: Promise<T>, ms: number, signal?: AbortSignal): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('Timeout')), ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new Error('Aborted'));
    });
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer)) as Promise<T>;
}

function getLocalDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function loadDashboardData(selectedDate: string, period: '7d' | '30d' = '7d') {
  // Try backend aggregated endpoint first (with real abort)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let backend: any;
    try {
      backend = await dashboardApi.getDashboard(period, selectedDate, controller.signal);
    } finally {
      clearTimeout(timer);
    }
    if (backend && backend.stats) {
      const repairStatesData = (backend.repairStates || []).map((r: any) => {
        const cfg = getEstadoConfig(r.estado);
        return { name: cfg.label, value: r.count, color: cfg.color };
      });
      const salesBreakdown = backend.salesBreakdown || { daily: [], stockSalesTotal: 0, repairSalesTotal: 0, stockSalesCount: 0 };
      return {
        stats: backend.stats,
        kpiTrends: backend.kpiTrends,
        topDevices: backend.topDevices || [],
        repairStatesData,
        repairs: backend.recentRepairs || [],
        salesData: backend.salesData || [],
        salesBreakdown: {
          stockSalesTotal: salesBreakdown.stockSalesTotal || 0,
          repairSalesTotal: salesBreakdown.repairSalesTotal || 0,
          stockSalesCount: salesBreakdown.stockSalesCount || 0,
          dailyBreakdown: salesBreakdown.daily || salesBreakdown.dailyBreakdown || [],
        },
        pendingDeliveries: backend.pendingDeliveries || [],
        stockAlerts: backend.stockAlerts || [],
        recentClients: backend.recentClients || [],
        dailyActivities: backend.dailyActivities || [],
        whatsappMovements: [] as any[],
        degraded: false,
      } as any;
    }
  } catch (e) {
    console.warn('Dashboard backend fallback', e);
  }

  // Fallback: parallel fetch + local calculations
  const [repairsResult, movementsResult, stockResult, clientsResult] = await Promise.allSettled([
    withTimeout(dashboardApi.getRepairs(), TIMEOUT_MS),
    withTimeout(dashboardApi.getStockMovements(), TIMEOUT_MS),
    withTimeout(dashboardApi.getStockItems(), TIMEOUT_MS),
    withTimeout(dashboardApi.getClients(), TIMEOUT_MS),
  ]);

  const repairs = repairsResult.status === 'fulfilled' ? repairsResult.value : [];
  const stockMovements = movementsResult.status === 'fulfilled' ? movementsResult.value : [];
  const stockItems = stockResult.status === 'fulfilled' ? stockResult.value : [];
  const clients = clientsResult.status === 'fulfilled' ? clientsResult.value : [];

  const stats = calculateStats(repairs);
  const kpiTrends = calculateKpiTrends(repairs);
  const topDevices = getTopDevices(repairs);
  const repairStatesData = calculateRepairStates(repairs);
  const recentRepairs = getRecentRepairs(repairs);
  const salesData = calculateSalesData(repairs, stockMovements);
  const salesBreakdown = calculateSalesBreakdown(repairs, stockMovements);
  const pendingDeliveries = getPendingDeliveries(repairs);
  const stockAlerts = getStockAlerts(stockItems);
  const recentClients = getRecentClients(clients);

  const dailyActivities = buildDailyActivities(selectedDate, repairs, stockMovements, clients);

  return { stats, kpiTrends, topDevices, repairStatesData, repairs: recentRepairs, salesData, salesBreakdown, pendingDeliveries, stockAlerts, recentClients, dailyActivities, whatsappMovements: [] as any[], degraded: true } as any;
}

function buildDailyActivities(selectedDate: string, repairs: any[], stockMovements: any[], clients: any[]) {
  const dateStr = selectedDate;

  const stockEntries = stockMovements
    .filter((m: any) => {
      const d = m.fecha ? new Date(m.fecha) : m.createdAt ? new Date(m.createdAt) : null;
      return d && getLocalDateStr(d) === dateStr;
    })
    .map((m: any) => ({
      id: m.id, type: 'Stock' as const,
      description: m.descripcion || m.description || m.item?.nombre || 'Movimiento de stock',
      quantity: m.cantidad || m.quantity || 0,
      time: m.fecha ? new Date(m.fecha).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : m.createdAt ? new Date(m.createdAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '\u2014',
    }));

  const repairEntries = repairs
    .filter((r: any) => {
      const d = r.fecha_ingreso ? new Date(r.fecha_ingreso) : r.updatedAt ? new Date(r.updatedAt) : null;
      return d && getLocalDateStr(d) === dateStr;
    })
    .map((r: any) => ({
      id: r.id, type: 'Reparación' as const,
      description: `Estado: ${r.estado} - ${r.dispositivo}`, quantity: 1,
      time: r.fecha_ingreso ? new Date(r.fecha_ingreso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '\u2014',
    }));

  const clientEntries = clients
    .filter((c: any) => {
      const d = c.fecha_registro ? new Date(c.fecha_registro) : c.createdAt ? new Date(c.createdAt) : c.created_at ? new Date(c.created_at) : null;
      return d && getLocalDateStr(d) === dateStr;
    })
    .map((c: any) => ({
      id: c.id, type: 'Cliente' as const,
      description: `Nuevo cliente: ${c.nombre_completo || c.nombre}`, quantity: 1,
      time: c.fecha_registro ? new Date(c.fecha_registro).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '\u2014',
    }));

  return [...stockEntries, ...repairEntries, ...clientEntries]
    .sort((a, b) => {
      // sort by time desc chronologically
      const ta = a.time === '\u2014' ? '' : a.time;
      const tb = b.time === '\u2014' ? '' : b.time;
      return tb.localeCompare(ta);
    })
    .slice(0, 20);
}

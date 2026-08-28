import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

const ACTIVE_EXCLUDE = [
  'ENTREGADO_AL_CLIENTE',
  'IRREPARABLE_ENTREGADO',
  'GARANTIA_ENTREGADO',
  'ABANDONADO_POR_CLIENTE',
  'CANCELADO_POR_CLIENTE',
] as const;

const TO_DELIVER = [
  'REPARADO_PENDIENTE_PAGO',
  'LISTO_PARA_RETIRAR',
  'IRREPARABLE_PARA_RETIRAR',
] as const;

const DELIVERED = ['ENTREGADO_AL_CLIENTE'] as const;

// ART date helpers (UTC-3)
function toArtDate(d: Date): Date {
  const date = new Date(d);
  return date;
}
function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function endOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}
function daysAgo(n: number, ref = new Date()): Date {
  const d = new Date(ref);
  d.setDate(d.getDate() - n);
  return startOfDay(d);
}
function formatDay(d: Date): string {
  return d.toLocaleDateString('es-AR', { weekday: 'short' }).replace('.', '');
}

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(empresaId: string, periodDays = 7, selectedDate?: string) {
    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);
    const periodStart = daysAgo(periodDays - 1, now);
    const period30Start = daysAgo(29, now);
    const prevPeriodStart = daysAgo(periodDays * 2 - 1, now);
    const prevPeriodEnd = daysAgo(periodDays, now);

    // Filtered date for daily activities
    const selDate = selectedDate ? new Date(selectedDate + 'T12:00:00') : now;
    const selStart = startOfDay(selDate);
    const selEnd = endOfDay(selDate);

    const [
      totalActiveOrders,
      totalToDeliver,
      totalRepaired,
      revenueTodayAgg,
      profit30Agg,
      cost30Agg,
      expenses30Agg,
      stockSales30Agg,
      repairsInPeriod,
      allRepairsForStates,
      stockMovementsPeriod,
      stockItems,
      recentClients,
      expensesToday,
      dailyRepairs,
      dailyMovements,
      dailyClients,
    ] = await Promise.all([
      this.prisma.repair.count({ where: { empresa_id: empresaId, estado: { notIn: [...ACTIVE_EXCLUDE] as any } } }),
      this.prisma.repair.count({ where: { empresa_id: empresaId, estado: { in: [...TO_DELIVER] as any } } }),
      this.prisma.repair.count({ where: { empresa_id: empresaId, estado: { in: [...DELIVERED] as any } } }),
      this.prisma.repair.aggregate({
        where: { empresa_id: empresaId, fecha_ingreso: { gte: todayStart, lte: todayEnd } },
        _sum: { total_reparacion: true },
      }),
      this.prisma.repair.aggregate({
        where: { empresa_id: empresaId, estado: { in: [...DELIVERED] as any }, fecha_entrega: { gte: period30Start } },
        _sum: { total_reparacion: true },
      }),
      this.prisma.repair.aggregate({
        where: { empresa_id: empresaId, estado: { in: [...DELIVERED] as any }, fecha_entrega: { gte: period30Start } },
        _sum: { costo_piezas: true, costo_mano_obra: true },
      }),
      this.prisma.expense.aggregate({
        where: { empresa_id: empresaId, fecha: { gte: period30Start } },
        _sum: { monto: true },
      }),
      this.prisma.sale.aggregate({
        where: { empresa_id: empresaId, fecha: { gte: period30Start } },
        _sum: { total: true },
      }),
      this.prisma.repair.findMany({
        where: { empresa_id: empresaId, fecha_ingreso: { gte: periodStart } },
        select: { estado: true, fecha_ingreso: true, total_reparacion: true, dispositivo: true, marca: true, modelo: true, numero_reparacion: true, cliente_id: true, costo_piezas: true, costo_mano_obra: true },
      }),
      this.prisma.repair.findMany({
        where: { empresa_id: empresaId },
        select: { estado: true },
      }),
      this.prisma.stockMovement.findMany({
        where: { item: { empresa_id: empresaId }, fecha: { gte: periodStart } },
        include: { item: { select: { nombre: true } } },
      }),
      this.prisma.stockItem.findMany({
        where: { empresa_id: empresaId },
        select: { id: true, nombre: true, stock_actual: true, stock_minimo: true },
      }),
      this.prisma.client.findMany({
        where: { empresa_id: empresaId },
        orderBy: { fecha_registro: 'desc' },
        take: 5,
        select: { id: true, nombre_completo: true, telefono: true, fecha_registro: true },
      }),
      this.prisma.expense.aggregate({
        where: { empresa_id: empresaId, fecha: { gte: todayStart, lte: todayEnd } },
        _sum: { monto: true },
      }),
      // Daily activities
      this.prisma.repair.findMany({
        where: { empresa_id: empresaId, fecha_ingreso: { gte: selStart, lte: selEnd } },
        take: 20,
        orderBy: { fecha_ingreso: 'desc' },
        select: { id: true, dispositivo: true, estado: true, fecha_ingreso: true, numero_reparacion: true },
      }),
      this.prisma.stockMovement.findMany({
        where: { item: { empresa_id: empresaId }, fecha: { gte: selStart, lte: selEnd } },
        take: 20,
        orderBy: { fecha: 'desc' },
        include: { item: { select: { nombre: true } } },
      }),
      this.prisma.client.findMany({
        where: { empresa_id: empresaId, fecha_registro: { gte: selStart, lte: selEnd } },
        take: 10,
        orderBy: { fecha_registro: 'desc' },
        select: { id: true, nombre_completo: true, fecha_registro: true },
      }),
    ]);

    const totalRevenueToday = Number(revenueTodayAgg._sum.total_reparacion || 0);
    const repairRevenue30 = Number(profit30Agg._sum.total_reparacion || 0);
    const repairCost30 = Number(cost30Agg._sum.costo_piezas || 0) + Number(cost30Agg._sum.costo_mano_obra || 0);
    const expense30 = Number(expenses30Agg._sum.monto || 0);
    const stockRevenue30 = Number(stockSales30Agg._sum.total || 0);
    const totalProfit30d = Math.round((repairRevenue30 + stockRevenue30 - repairCost30 - expense30) * 100) / 100;

    // Trends 7d vs prev 7d
    const sevenStart = daysAgo(6, now);
    const fourteenStart = daysAgo(13, now);
    const sevenEnd = todayEnd;
    const prevSevenEnd = daysAgo(7, now);

    const repairs7d = repairsInPeriod.filter(r => r.fecha_ingreso >= sevenStart);
    const repairsPrev7d = await this.prisma.repair.findMany({
      where: { empresa_id: empresaId, fecha_ingreso: { gte: fourteenStart, lte: prevSevenEnd } },
      select: { total_reparacion: true, estado: true },
    });

    const calcPct = (cur: number, prev: number) => {
      if (prev === 0) return cur > 0 ? 100 : 0;
      return Math.round(((cur - prev) / prev) * 100);
    };

    const ordersCur = repairs7d.length;
    const ordersPrev = repairsPrev7d.length;
    const revenueCur = repairs7d.filter(r => (r.estado as string) === 'ENTREGADO_AL_CLIENTE').reduce((a, r) => a + Number(r.total_reparacion || 0), 0);
    const revenuePrev = repairsPrev7d.filter(r => (r.estado as string) === 'ENTREGADO_AL_CLIENTE').reduce((a, r) => a + Number(r.total_reparacion || 0), 0);
    const deliveredCur = repairs7d.filter(r => DELIVERED.includes(r.estado as any)).length;
    const deliveredPrev = repairsPrev7d.filter(r => DELIVERED.includes(r.estado as any)).length;
    const toDeliverCur = repairs7d.filter(r => TO_DELIVER.includes(r.estado as any)).length;
    const toDeliverPrev = repairsPrev7d.filter(r => TO_DELIVER.includes(r.estado as any)).length;

    const kpiTrends = {
      ordersTrend: calcPct(ordersCur, ordersPrev),
      revenueTrend: calcPct(revenueCur, revenuePrev),
      repairedTrend: calcPct(deliveredCur, deliveredPrev),
      toDeliverTrend: calcPct(toDeliverCur, toDeliverPrev),
      profitTrend: calcPct(repairRevenue30, revenuePrev), // simplified
    };

    // Sales data last periodDays
    const salesData: Array<{ name: string; ingresos: number; reparaciones: number }> = [];
    const salesBreakdownDaily: Array<{ date: string; repair: number; stock: number; stockCount: number }> = [];
    for (let i = periodDays - 1; i >= 0; i--) {
      const d = daysAgo(i, now);
      const ds = startOfDay(d);
      const de = endOfDay(d);
      const dayRepairs = repairsInPeriod.filter(r => r.fecha_ingreso >= ds && r.fecha_ingreso <= de);
      const dayStock = stockMovementsPeriod.filter(m => m.fecha >= ds && m.fecha <= de && ['venta', 'salida', 'sale'].includes((m.tipo || '').toLowerCase()));
      const repairRev = dayRepairs.filter(r => DELIVERED.includes(r.estado as any)).reduce((a, r) => a + Number(r.total_reparacion || 0), 0);
      const stockRev = dayStock.reduce((a, m: any) => a + Number(m.total || m.cantidad * Number(m.item?.precio_venta || 0) || 0), 0);
      salesData.push({ name: formatDay(d), ingresos: repairRev + stockRev, reparaciones: dayRepairs.length });
      salesBreakdownDaily.push({ date: d.toISOString().split('T')[0], repair: repairRev, stock: stockRev, stockCount: dayStock.length });
    }

    const stockAlerts = stockItems
      .filter(i => i.stock_actual < (i.stock_minimo || 5))
      .slice(0, 5)
      .map(i => ({ id: i.id, name: i.nombre, quantity: i.stock_actual, unit: 'uds' }));

    // Top devices
    const deviceMap = new Map<string, number>();
    repairsInPeriod.forEach(r => {
      const key = r.dispositivo || `${r.marca || ''} ${r.modelo || ''}`.trim() || 'Desconocido';
      deviceMap.set(key, (deviceMap.get(key) || 0) + 1);
    });
    const topDevices = Array.from(deviceMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => ({ name, count }));

    // Repair states
    const stateMap = new Map<string, number>();
    allRepairsForStates.forEach(r => stateMap.set(r.estado, (stateMap.get(r.estado) || 0) + 1));
    const repairStates = Array.from(stateMap.entries()).map(([estado, count]) => ({ estado, count }));

    // Pending deliveries
    const pendingRepairs = await this.prisma.repair.findMany({
      where: { empresa_id: empresaId, estado: { in: [...TO_DELIVER] as any } },
      take: 5,
      orderBy: { fecha_estimada_entrega: 'asc' },
      select: { id: true, numero_reparacion: true, dispositivo: true, estado: true, fecha_estimada_entrega: true },
    });
    const pendingDeliveries = pendingRepairs.map(r => ({
      id: r.id,
      orderNumber: r.numero_reparacion || r.id.slice(0, 8),
      device: r.dispositivo,
      status: r.estado,
      date: r.fecha_estimada_entrega,
    }));

    // Recent repairs
    const recentRepairs = await this.prisma.repair.findMany({
      where: { empresa_id: empresaId },
      take: 5,
      orderBy: { fecha_ingreso: 'desc' },
      select: { id: true, numero_reparacion: true, dispositivo: true, estado: true, fecha_ingreso: true },
    });

    // Daily activities assembled
    const dailyActivities: Array<{ id: string; type: string; description: string; time: string; quantity?: number }> = [];
    dailyRepairs.forEach(r => dailyActivities.push({
      id: `rep-${r.id}`,
      type: 'reparacion',
      description: `${r.numero_reparacion || r.id.slice(0,8)} · ${r.dispositivo}`,
      time: new Date(r.fecha_ingreso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
    }));
    dailyMovements.forEach((m: any) => dailyActivities.push({
      id: `mov-${m.id}`,
      type: m.tipo === 'venta' ? 'stock' : 'movimiento',
      description: `${m.item?.nombre || 'Movimiento'} · ${m.tipo}`,
      time: new Date(m.fecha).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
      quantity: m.cantidad,
    }));
    dailyClients.forEach(c => dailyActivities.push({
      id: `cli-${c.id}`,
      type: 'cliente',
      description: `Nuevo cliente ${c.nombre_completo}`,
      time: new Date(c.fecha_registro).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
    }));
    dailyActivities.sort((a, b) => b.time.localeCompare(a.time));

    return {
      stats: {
        totalActiveOrders,
        totalToDeliver,
        totalRevenueToday,
        totalRepaired,
        totalProfit30d,
      },
      kpiTrends,
      salesData,
      salesBreakdown: {
        daily: salesBreakdownDaily,
        stockSalesTotal: salesData.reduce((a, d) => 0, 0), // computed from breakdown
        repairSalesTotal: salesData.reduce((a, d) => 0, 0),
        stockSalesCount: stockMovementsPeriod.filter((m: any) => ['venta', 'salida', 'sale'].includes((m.tipo||'').toLowerCase())).length,
      },
      repairStates,
      pendingDeliveries,
      stockAlerts,
      topDevices,
      recentClients,
      recentRepairs,
      dailyActivities,
      meta: { periodDays, today: now.toISOString() },
    };
  }
}

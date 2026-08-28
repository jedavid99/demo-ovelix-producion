import React from 'react';
import { motion } from 'framer-motion';
import { MdRefresh } from 'react-icons/md';
import { useDashboard } from '../hooks/useDashboard';
import { StatsGrid } from '../components/StatsGrid';
import { RevenueChart } from '../components/RevenueChart';
import RecentDeliveries from '../components/RecentActivityList';
import { QuickActions } from '../components/QuickActions';
import { ProfitChart } from '../components/ProfitChart';
import { SalesSummary } from '../components/SalesSummary';
import { DailyMovements } from '../components/DailyMovements';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { ErrorState } from '@/shared/components/async/ErrorState';

function LoadingSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-5 w-64" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-32 rounded-lg" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Skeleton className="h-52 rounded-lg" />
        <Skeleton className="h-52 rounded-lg" />
      </div>
      <Skeleton className="h-80 rounded-lg" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Skeleton className="h-72 rounded-lg" />
        <Skeleton className="h-72 rounded-lg" />
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const {
    isModalOpen, setIsModalOpen,
    isStatesModalOpen, setIsStatesModalOpen,
    loading, error, lastUpdated,
    selectedDate, setSelectedDate,
    period, setPeriod,
    degraded,
    repairs, dailyActivities, salesData,
    pendingDeliveries, stockAlerts, repairStatesData,
    stats, kpiTrends, salesBreakdown,
    topDevices, recentClients,
    refreshData,
  } = useDashboard();

  if (loading) return <LoadingSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refreshData} />;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-5"
    >
      {/* Cabecera */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">Dashboard</h1>
          <p className="text-muted-foreground">Bienvenido al panel de administración</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border p-1 gap-1">
            <Button variant={period === '7d' ? 'secondary' : 'ghost'} size="sm" className="h-7 text-xs px-3" onClick={() => setPeriod('7d')}>7d</Button>
            <Button variant={period === '30d' ? 'secondary' : 'ghost'} size="sm" className="h-7 text-xs px-3" onClick={() => setPeriod('30d')}>30d</Button>
          </div>
          {lastUpdated && (
            <span className="text-xs text-muted-foreground hidden sm:inline">
              Actualizado {lastUpdated.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={refreshData} className="gap-1">
            <MdRefresh size={16} /> Actualizar
          </Button>
        </div>
      </div>

      {degraded && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
          Modo degradado — backend no disponible, mostrando datos parciales (limit 100). Revisa la conexión a <code>/api/dashboard</code>.
        </div>
      )}

      {/* Estadísticas */}
      <StatsGrid stats={stats} kpiTrends={kpiTrends} loading={false} />

      {/* Gráfico de beneficios (ancho completo) */}
      <ProfitChart totalProfit30d={stats.totalProfit30d} salesData={salesData} loading={false} period={period} />

      {/* Fila principal: RevenueChart a la izquierda (3/5) y QuickActions + SalesSummary apilados a la derecha (2/5) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3 space-y-5">
          <RevenueChart
            salesData={salesData}
            repairStatesData={repairStatesData}
            repairs={repairs}
            onStatesModalOpen={() => setIsStatesModalOpen(true)}
          />
        </div>
        <div className="lg:col-span-2 flex flex-col gap-5">
          <QuickActions
            isModalOpen={isModalOpen}
            setIsModalOpen={setIsModalOpen}
            isStatesModalOpen={isStatesModalOpen}
            setIsStatesModalOpen={setIsStatesModalOpen}
            repairStatesData={repairStatesData}
          />
          <SalesSummary
            stockSalesTotal={salesBreakdown.stockSalesTotal}
            repairSalesTotal={salesBreakdown.repairSalesTotal}
            stockSalesCount={salesBreakdown.stockSalesCount}
            dailyBreakdown={salesBreakdown.dailyBreakdown}
            loading={false}
          />
        </div>
      </div>

      {/* Top dispositivos + Clientes recientes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm">Top Dispositivos</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {topDevices.length ? (
              <div className="space-y-2">
                {topDevices.map((d: any, i: number) => (
                  <div key={d.name} className="flex items-center justify-between p-2 rounded-lg border bg-card hover:bg-muted/50">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{i + 1}</span>
                      <span className="text-sm font-medium truncate">{d.name}</span>
                    </div>
                    <Badge variant="secondary">{d.count}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">Sin datos de dispositivos</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm">Clientes Recientes</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {recentClients.length ? (
              <div className="space-y-2">
                {recentClients.map((c: any) => (
                  <div key={c.id} className="flex items-center justify-between p-2 rounded-lg border hover:bg-muted/50">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{c.nombre_completo  }</p>
                      <p className="text-xs text-muted-foreground">{c.telefono} · {c.dni}</p>
                    </div>
                    <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => window.location.href = '/clients'}>Ver</Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">Sin clientes recientes</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Fila inferior: entregas recientes y movimientos diarios */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <div className="h-full">
          <RecentDeliveries
            pendingDeliveries={pendingDeliveries}
            stockAlerts={stockAlerts}
          />
        </div>
        <div className="h-full">
          <DailyMovements
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            onRegisterMovementClick={() => setIsModalOpen(true)}
            dailyActivities={dailyActivities}
            loading={false}
          />
        </div>
      </div>
    </motion.div>
  );
}
export { DashboardPage as Dashboard };
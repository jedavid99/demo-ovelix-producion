import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Plus, Users, UserCheck, UserX, SearchX } from 'lucide-react';
import { MdPerson } from 'react-icons/md';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent } from '@/shared/components/ui/card';
import { AsyncState } from '@/shared/components/async/AsyncState';
import { useClientsPage } from '../hooks/useClientsPage';
import { ClientsFilters } from '../components/ClientsFilters';
import { ClientsTable } from '../components/ClientsTable';
import { ClientsPagination } from '../components/ClientsPagination';
import ViewClientModal from '@/features/components/ViewClientModal';
import EditClientModal from '@/features/components/EditClientModal';
import DeleteClientDialog from '@/features/components/DeleteClientDialog';
import DeactivateClientDialog from '@/features/components/DeactivateClientDialog';

export default function ClientsPage() {
  const hook = useClientsPage();
  const total = hook.clients.length;
  const activos = hook.clients.filter(c => c.estado === 'activo').length;
  const inactivos = total - activos;

  const kpiData = [
    { label: 'Total', value: total, sub: 'fichas', Icon: Users, accent: 'border-l-primary', bg: 'bg-primary/10', color: 'text-primary' },
    { label: 'Activos', value: activos, sub: 'habilitados', Icon: UserCheck, accent: 'border-l-emerald-500', bg: 'bg-emerald-500/10', color: 'text-emerald-600' },
    { label: 'Inactivos', value: inactivos, sub: 'archivados', Icon: UserX, accent: 'border-l-amber-500', bg: 'bg-amber-500/10', color: 'text-amber-600' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="space-y-4">
      {/* Header: thesis */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">Directorio · Personas</p>
          <h1 className="text-2xl font-bold tracking-tight leading-none mt-1">Clientes</h1>
          <p className="text-sm text-muted-foreground mt-1">Fichas que usan reparaciones, ventas y WhatsApp — buscá por nombre, DNI o teléfono</p>
        </div>
        <Link to="/clients/add">
          <Button size="sm" className="h-9 shadow-sm"><Plus size={16} className="mr-1.5" /> Nuevo cliente</Button>
        </Link>
      </div>

      {/* KPIs como fichas de biblioteca */}
      <div className="grid grid-cols-3 gap-3">
        {kpiData.map(it => (
          <Card key={it.label} className={`border-l-4 ${it.accent} hover:shadow-sm transition-shadow`}>
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground">{it.label}</p>
                <div className={`h-6 w-6 rounded-md ${it.bg} flex items-center justify-center`}><it.Icon className={`h-3.5 w-3.5 ${it.color}`} /></div>
              </div>
              <p className="text-xl font-bold leading-none">{it.value}</p>
              <p className="text-[11px] text-muted-foreground">{it.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <ClientsFilters query={hook.query} onSearch={hook.onSearch} statusFilter={hook.statusFilter} onStatusFilter={hook.setStatusFilter} totalFiltered={hook.totalFiltered} />

      <AsyncState
        loading={hook.loading}
        error={hook.error}
        empty={!hook.loading && !hook.error && hook.paginatedData.length === 0}
        onRetry={() => window.location.reload()}
        emptyIcon={hook.query || hook.statusFilter !== 'all' ? SearchX : MdPerson}
        emptyTitle={hook.query || hook.statusFilter !== 'all' ? 'Sin coincidencias' : 'Aún no hay fichas'}
        emptyDescription={hook.query || hook.statusFilter !== 'all' ? 'Probá con otro nombre, DNI o limpiá los filtros' : 'Creá la primera ficha para usarla en reparaciones y ventas'}
        emptyActionLabel={!hook.query && hook.statusFilter === 'all' ? 'Crear cliente' : 'Limpiar filtros'}
        onEmptyAction={() => hook.query || hook.statusFilter !== 'all' ? (hook.onSearch(''), hook.setStatusFilter('all')) : (window.location.href = '/clients/add')}
      >
        <ClientsTable data={hook.paginatedData} onView={hook.handleViewClient} onEdit={hook.handleEditClient} onDeactivate={hook.handleDeactivateClick} onDelete={hook.handleDeleteClick} />
        <ClientsPagination page={hook.page} totalPages={hook.totalPages} totalFiltered={hook.totalFiltered} pageSize={5} onPageChange={hook.setPage} />
      </AsyncState>

      <ViewClientModal open={hook.viewModalOpen} onOpenChange={hook.setViewModalOpen} client={hook.selectedClient} />
      <EditClientModal open={hook.editModalOpen} onOpenChange={hook.setEditModalOpen} client={hook.selectedClient} onSuccess={hook.handleEditSuccess} />
      <DeleteClientDialog open={hook.deleteDialogOpen} onOpenChange={hook.setDeleteDialogOpen} client={hook.selectedClient} onConfirm={hook.handleDeleteConfirm} loading={hook.mutationLoading} />
      <DeactivateClientDialog open={hook.deactivateDialogOpen} onOpenChange={hook.setDeactivateDialogOpen} client={hook.selectedClient} onConfirm={hook.handleDeactivateConfirm} loading={hook.mutationLoading} action={hook.deactivateAction} />
    </motion.div>
  );
}

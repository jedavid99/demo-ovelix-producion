import { useState } from 'react'
import { Smartphone, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/shared/components/ui/button'
import { toast } from '@/shared/components/ui/use-toast'
import { stockService } from '@/services/stockService'
import { useIPhoneInventory } from './hooks/useInventoryState'
import { InventoryHeader } from './components/InventoryHeader'
import { KPICards } from './components/KPICards'
import { InventoryFilters } from './components/InventoryFilters'
import { InventoryTable } from './components/InventoryTable'
import { DetailModal } from './components/DetailModal'
import { DeleteModal } from './components/DeleteModal'
import type { StockItem } from '@/types/stock.types'

export default function IPhoneInventoryList() {
  const {
    items, total, totalStock, totalValue, sinStock,
    modelos, loading, error,
    search, setSearch,
    filterModelo, setFilterModelo,
    filterEstado, setFilterEstado,
    refetch,
  } = useIPhoneInventory()

  const [viewItem, setViewItem] = useState<StockItem | null>(null)
  const [deleteItem, setDeleteItem] = useState<StockItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteItem) return
    setDeleting(true)
    try {
      await stockService.delete(deleteItem.id)
      toast({ title: 'Eliminado', description: `${deleteItem.nombre} eliminado del inventario` })
      setDeleteItem(null)
      refetch()
    } catch (err: any) {
      toast({ title: 'Error', description: err?.message || 'No se pudo eliminar', variant: 'destructive' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col h-full gap-3">
      <InventoryHeader />

      <KPICards
        totalUnits={total}
        totalStock={totalStock}
        totalValue={totalValue}
        sinStock={sinStock}
      />

      <div className="flex-1 min-h-0 bg-card rounded-xl border border-border/60 overflow-hidden shadow-sm flex flex-col">
        <InventoryFilters
          search={search}
          onSearchChange={setSearch}
          modelos={modelos}
          filterModelo={filterModelo}
          onModeloChange={setFilterModelo}
          filterEstado={filterEstado}
          onEstadoChange={setFilterEstado}
        />
        <InventoryTable
          items={items}
          loading={loading}
          error={error}
          onRetry={refetch}
          onView={setViewItem}
          onDelete={setDeleteItem}
        />
      </div>

      <DetailModal item={viewItem} open={!!viewItem} onClose={() => setViewItem(null)} />
      <DeleteModal item={deleteItem} open={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={handleDelete} loading={deleting} />
    </div>
  )
}

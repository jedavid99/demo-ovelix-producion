import { useState, useEffect, useCallback } from 'react'
import { stockService } from '@/services/stockService'
import type { StockItem } from '@/types/stock.types'

function isIPhone(item: StockItem): boolean {
  if (item.tipo_producto !== 'equipo') return false
  const marca = (item.marca || '').toLowerCase()
  const modelo = (item.modelo || '').toLowerCase()
  const nombre = (item.nombre || '').toLowerCase()
  const categoria = (item.categoria || '').toLowerCase()
  return categoria === 'iphones' || marca === 'apple' || modelo.includes('iphone') || nombre.includes('iphone')
}

export function useIPhoneInventory() {
  const [items, setItems] = useState<StockItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filterModelo, setFilterModelo] = useState('')
  const [filterEstado, setFilterEstado] = useState('')

  const fetchItems = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await stockService.list({ limit: 500, estado: 'activo' })
      const raw = (res as any)?.data?.data ?? (res as any)?.data ?? []
      const all: StockItem[] = Array.isArray(raw) ? raw : []
      setItems(all.filter(isIPhone))
    } catch (err: any) {
      setError(err?.message || 'Error al cargar inventario')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchItems() }, [fetchItems])

  const modelos = [...new Set(items.map(i => i.modelo).filter(Boolean))].sort()

  const filtered = items.filter(item => {
    if (search) {
      const q = search.toLowerCase()
      if (!item.nombre.toLowerCase().includes(q) && !item.codigo.toLowerCase().includes(q) && !(item.modelo || '').toLowerCase().includes(q)) {
        return false
      }
    }
    if (filterModelo && item.modelo !== filterModelo) return false
    if (filterEstado === 'con_stock' && item.stock_actual <= 0) return false
    if (filterEstado === 'sin_stock' && item.stock_actual > 0) return false
    return true
  })

  const totalStock = items.reduce((s, i) => s + i.stock_actual, 0)
  const totalValue = items.reduce((s, i) => s + i.stock_actual * Number(i.precio_venta), 0)
  const sinStock = items.filter(i => i.stock_actual <= 0).length

  return {
    items: filtered,
    total: filtered.length,
    totalStock,
    totalValue,
    sinStock,
    modelos,
    loading,
    error,
    search, setSearch,
    filterModelo, setFilterModelo,
    filterEstado, setFilterEstado,
    refetch: fetchItems,
  }
}

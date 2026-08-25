import { useState, useEffect, useCallback } from 'react'
import { expenseService } from '@/services/expenseService'
import { getCategoryLabel } from '../constants'

const CATEGORY_HEX: Record<string, string> = {
  repuestos: '#3b82f6',
  servicios: '#a855f7',
  alquiler: '#f43f5e',
  salarios: '#f59e0b',
  marketing: '#06b6d4',
  impuestos: '#f97316',
  transporte: '#6366f1',
  otros: '#94a3b8',
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [totalExpenses, setTotalExpenses] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [catRes, sumRes] = await Promise.all([
        expenseService.getCategories(),
        expenseService.getSummary(),
      ])

      const catWrapper = catRes as unknown as Record<string, unknown>
      const names = Array.isArray(catRes)
        ? (catRes as string[])
        : Array.isArray(catWrapper?.data)
          ? (catWrapper.data as string[])
          : []

      const sumWrapper = sumRes as unknown as Record<string, unknown>
      const summary = (sumWrapper?.data ?? sumRes) as {
        totalSpent?: number
        categoryTotals?: Record<string, number>
      }
      const totals = summary?.categoryTotals ?? {}
      const spent = Number(summary?.totalSpent) || 0

      setTotalExpenses(spent)

      const list: Category[] = names
        .map((name) => ({
          id: name,
          name,
          description: '',
          type: 'expense' as const,
          status: 'active' as const,
          icon: 'Tag',
          expenseCount: 0,
          totalAmount: totals[name] ?? 0,
          hexColor: CATEGORY_HEX[name] || '#94a3b8',
        }))
        .sort((a, b) => b.totalAmount - a.totalAmount)

      setCategories(list)
      setCurrentPage(1)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e?.response?.data?.message || e?.message || 'Error al cargar las categorías')
      setCategories([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * 10,
    currentPage * 10
  )

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / 10))

  const topCategory = categories[0]
  const topPct = topCategory && totalExpenses > 0
    ? ((topCategory.totalAmount / totalExpenses) * 100).toFixed(0)
    : '0'
  const avgPerExpense = categories.length > 0 ? totalExpenses / categories.reduce((s, c) => s + (c.totalAmount > 0 ? 1 : 0), 0) || 1 : 0

  const clearFilters = () => {
    setSearchTerm('')
    setCurrentPage(1)
  }

  return {
    categories,
    totalExpenses,
    loading,
    error,
    refetch: fetchCategories,
    searchTerm,
    setSearchTerm,
    currentPage,
    setCurrentPage,
    filteredCategories,
    paginatedCategories,
    totalPages,
    topCategory: topCategory ? { label: getCategoryLabel(topCategory.name), pct: topPct, color: topCategory.hexColor } : null,
    avgPerExpense,
    clearFilters,
    hasActiveFilters: searchTerm !== '',
  }
}

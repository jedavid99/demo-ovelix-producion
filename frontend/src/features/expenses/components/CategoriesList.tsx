import { Tag } from 'lucide-react'
import { EmptyState } from '@/shared/components/async/EmptyState'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import { getCategoryLabel } from '../constants'
import { formatCurrencyARS } from '../expensesPage/constants'
import type { Category } from '../types/categories.types'

interface CategoriesListProps {
  filteredCategories: Category[]
  paginatedCategories: Category[]
  currentPage: number
  totalPages: number
  totalExpenses: number
  onPageChange: React.Dispatch<React.SetStateAction<number>>
}

const ITEMS_PER_PAGE = 10

function CategoriesList({
  filteredCategories, paginatedCategories, currentPage, totalPages, totalExpenses, onPageChange,
}: CategoriesListProps) {
  if (filteredCategories.length === 0) {
    return (
      <Card className="mt-4">
        <CardContent className="p-12">
          <EmptyState
            icon={Tag}
            title="No hay categorías"
            description="Registra gastos para ver el desglose por categoría."
          />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mt-4">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-border/60">
              <tr className="text-xs text-muted-foreground uppercase tracking-wider">
                <th className="px-5 py-3 font-semibold text-left">Categoría</th>
                <th className="px-5 py-3 font-semibold text-left">Proporción</th>
                <th className="px-5 py-3 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {paginatedCategories.map((category) => {
                const pct = totalExpenses > 0 ? (category.totalAmount / totalExpenses) * 100 : 0
                return (
                  <tr
                    key={category.id}
                    className="group hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105"
                          style={{ backgroundColor: `${category.hexColor}15` }}
                        >
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: category.hexColor }} />
                        </div>
                        <span className="text-sm font-medium text-foreground">{getCategoryLabel(category.name)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-24 h-1.5 rounded-full bg-muted/50 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: category.hexColor }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground font-medium tabular-nums">{pct.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="text-sm font-semibold text-foreground tabular-nums">
                        {category.totalAmount > 0 ? formatCurrencyARS(category.totalAmount) : '—'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-border/60">
            <p className="text-xs text-muted-foreground">
              {filteredCategories.length} categoría{filteredCategories.length !== 1 ? 's' : ''}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() => onPageChange((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() => onPageChange((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Siguiente
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default CategoriesList

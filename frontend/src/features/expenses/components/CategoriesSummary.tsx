import { PieChart, TrendingUp, DollarSign, BarChart3 } from 'lucide-react'
import { Card, CardContent } from '@/shared/components/ui/card'
import { formatCurrencyARS } from '../expensesPage/constants'
import { getCategoryLabel } from '../constants'
import type { Category } from '../types/categories.types'

interface CategoriesSummaryProps {
  categories: Category[]
  totalExpenses: number
  topCategory: { label: string; pct: string; color: string } | null
  avgPerExpense: number
}

const DONUT_COLORS = [
  '#3b82f6', '#a855f7', '#f43f5e', '#f59e0b',
  '#06b6d4', '#f97316', '#6366f1', '#94a3b8',
]

function StatCard({ icon: Icon, label, value, color }: { icon: typeof TrendingUp; label: string; value: string | number; color: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border/50">
      <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${color} bg-opacity-10`} style={{ backgroundColor: `${color}15` }}>
        <Icon size={18} style={{ color }} />
      </div>
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">{label}</p>
        <p className="text-lg font-bold text-foreground leading-tight">{value}</p>
      </div>
    </div>
  )
}

function DonutChart({ categories, totalExpenses }: { categories: Category[]; totalExpenses: number }) {
  const activeCategories = categories.filter(c => c.totalAmount > 0)
  let cumulative = 0

  return (
    <Card className="h-full">
      <CardContent className="p-6 h-full flex flex-col">
        <div className="flex items-center gap-2 mb-6">
          <PieChart size={16} className="text-primary" />
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Distribución</h3>
        </div>

        {activeCategories.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <PieChart size={40} className="mx-auto mb-3 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Sin datos para mostrar</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-6">
            <div className="relative w-48 h-48">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                {activeCategories.map((cat, i) => {
                  const pct = totalExpenses > 0 ? (cat.totalAmount / totalExpenses) * 100 : 0
                  const dashArray = `${pct * 2.827} ${(100 - pct) * 2.827}`
                  const dashOffset = -cumulative * 2.827
                  cumulative += pct
                  return (
                    <circle
                      key={cat.id}
                      cx="50" cy="50" r="40"
                      fill="none"
                      stroke={cat.hexColor}
                      strokeWidth="12"
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="round"
                      className="transition-all duration-700"
                    />
                  )
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Total</span>
                <span className="text-xl font-bold text-foreground leading-tight">{formatCurrencyARS(totalExpenses)}</span>
              </div>
            </div>

            <div className="w-full space-y-2">
              {activeCategories.map((cat) => {
                const pct = totalExpenses > 0 ? ((cat.totalAmount / totalExpenses) * 100) : 0
                return (
                  <div key={cat.id} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: cat.hexColor }} />
                    <span className="text-sm text-foreground flex-1 truncate">{getCategoryLabel(cat.name)}</span>
                    <div className="w-20 h-1.5 rounded-full bg-muted/50 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: cat.hexColor }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-10 text-right">{pct.toFixed(0)}%</span>
                    <span className="text-sm font-semibold text-foreground w-24 text-right">{formatCurrencyARS(cat.totalAmount)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function CategoriesSummary({ categories, totalExpenses, topCategory, avgPerExpense }: CategoriesSummaryProps) {
  const withGastos = categories.filter(c => c.totalAmount > 0).length

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={BarChart3} label="Categorías" value={categories.length} color="#3b82f6" />
        <StatCard icon={TrendingUp} label="Con gastos" value={withGastos} color="#10b981" />
        <StatCard icon={PieChart} label="Principal" value={topCategory ? topCategory.label : '—'} color="#a855f7" />
        <StatCard icon={DollarSign} label="Promedio / gasto" value={formatCurrencyARS(avgPerExpense)} color="#f59e0b" />
      </div>
    </>
  )
}

CategoriesSummary.DonutChart = DonutChart

export default CategoriesSummary

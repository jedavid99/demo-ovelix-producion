import { PieChart, TrendingUp, DollarSign, Hash } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { formatCurrencyARS, CATEGORY_DOT_COLORS } from '../constants';
import { getCategoryLabel } from '../../constants';
import type { Expense } from '../types';

interface CategorySidebarProps {
  expenses: Expense[];
  categoryTotals: Record<string, number>;
  totalSpent: number;
}

const DONUT_COLORS = [
  '#3b82f6', '#a855f7', '#f43f5e', '#f59e0b',
  '#60a5fa', '#fb7185', '#c084fc', '#94a3b8',
];

function getInsights(expenses: Expense[], totalSpent: number, categoryTotals: Record<string, number>) {
  const insights: { icon: typeof TrendingUp; text: string; color: string }[] = [];

  if (expenses.length === 0) return insights;

  const avgAmount = totalSpent / expenses.length;
  insights.push({
    icon: DollarSign,
    text: `Promedio por gasto: ${formatCurrencyARS(avgAmount)}`,
    color: 'text-green-600',
  });

  const cats = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  if (cats.length > 0) {
    const [topCat, topAmt] = cats[0];
    const pct = totalSpent > 0 ? ((topAmt / totalSpent) * 100).toFixed(0) : '0';
    insights.push({
      icon: TrendingUp,
      text: `${getCategoryLabel(topCat)} representa el ${pct}% del total`,
      color: 'text-blue-600',
    });
  }

  insights.push({
    icon: Hash,
    text: `${expenses.length} gasto${expenses.length !== 1 ? 's' : ''} registrado${expenses.length !== 1 ? 's' : ''}`,
    color: 'text-purple-600',
  });

  return insights;
}

export function CategorySidebar({ expenses, categoryTotals, totalSpent }: CategorySidebarProps) {
  const navigate = useNavigate();
  const categories = Object.keys(categoryTotals).sort((a, b) => (categoryTotals[b] || 0) - (categoryTotals[a] || 0));
  const insights = getInsights(expenses, totalSpent, categoryTotals);

  const total = categories.reduce((sum, cat) => sum + (categoryTotals[cat] || 0), 0);
  let cumulativePercent = 0;

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="p-5">
          <h3 className="text-foreground font-semibold mb-5 flex items-center gap-2 text-sm">
            <PieChart size={16} className="text-primary" />
            Distribución por Categoría
          </h3>
          {expenses.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <PieChart size={32} className="mx-auto mb-2 opacity-40" />
              <p className="font-medium text-sm">Sin datos</p>
              <p className="text-xs">Agrega gastos para ver la distribución</p>
            </div>
          ) : (
            <>
              <div className="relative w-40 h-40 mx-auto mb-6">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  {categories.map((cat, i) => {
                    const pct = total > 0 ? (categoryTotals[cat] / total) * 100 : 0;
                    const dashArray = `${pct * 2.827} ${(100 - pct) * 2.827}`;
                    const dashOffset = -cumulativePercent * 2.827;
                    cumulativePercent += pct;
                    return (
                      <circle key={cat} cx="50" cy="50" r="45" fill="none"
                        stroke={DONUT_COLORS[i % DONUT_COLORS.length]}
                        strokeWidth="14" strokeDasharray={dashArray}
                        strokeDashoffset={dashOffset}
                        className="transition-all duration-500"
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Total</span>
                  <span className="text-base font-bold text-foreground leading-tight">{formatCurrencyARS(totalSpent)}</span>
                </div>
              </div>
              <div className="space-y-2.5">
                {categories.map((cat, i) => {
                  const pct = total > 0 ? ((categoryTotals[cat] / total) * 100).toFixed(1) : '0';
                  return (
                    <div key={cat} className="flex items-center justify-between py-1">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${CATEGORY_DOT_COLORS[cat] || 'bg-slate-400'}`} />
                        <span className="text-sm text-foreground">{getCategoryLabel(cat)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{pct}%</span>
                        <span className="text-sm font-semibold text-foreground w-24 text-right">{formatCurrencyARS(categoryTotals[cat])}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
          <Button variant="outline" className="w-full mt-5 h-9 text-sm" onClick={() => navigate('/expenses/categories')}>
            Ver reporte detallado
          </Button>
        </CardContent>
      </Card>
      <Card className="bg-primary/5 border-primary/10">
        <CardContent className="p-5">
          <h4 className="text-primary font-semibold text-xs uppercase tracking-wider mb-3.5 flex items-center gap-2">
            <TrendingUp size={14} />
            Insights Rápidos
          </h4>
          {expenses.length === 0 ? (
            <p className="text-xs text-muted-foreground">Sin datos para analizar.</p>
          ) : (
            <ul className="space-y-3">
              {insights.map((insight, i) => (
                <li key={i} className="flex gap-2.5">
                  <insight.icon size={16} className={`${insight.color} flex-shrink-0 mt-0.5`} />
                  <p className="text-xs text-foreground leading-relaxed">{insight.text}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

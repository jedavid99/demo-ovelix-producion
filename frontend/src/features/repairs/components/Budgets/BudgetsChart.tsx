import React from 'react';
import { BarChart3 } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { EmptyState } from '@/shared/components/async/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { STATUS_COLORS } from './Budgets.types';

interface StatusData {
  name: string;
  value: number;
}

interface BudgetsChartProps {
  statusData: StatusData[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md">
      <p className="text-sm font-medium text-foreground">{payload[0].name}</p>
      <p className="font-mono text-sm text-primary">{payload[0].value} presupuesto{payload[0].value !== 1 ? 's' : ''}</p>
    </div>
  );
};

export const BudgetsChart: React.FC<BudgetsChartProps> = ({ statusData }) => {
  if (statusData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Distribución por estado</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState icon={BarChart3} title="Sin datos de presupuestos" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Distribución por estado</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={statusData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {statusData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={STATUS_COLORS[entry.name as keyof typeof STATUS_COLORS]}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              iconSize={8}
              formatter={(value: string) => (
                <span className="text-xs text-muted-foreground">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

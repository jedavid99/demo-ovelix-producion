import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { formatCurrency } from '../constants';

interface OrderSummaryProps {
  subtotal: number;
  total: number;
  ivaRate: number;
}

export function OrderSummary({ subtotal, total, ivaRate }: OrderSummaryProps) {
  const iva = subtotal * ivaRate;
  const ivaPercent = Math.round(ivaRate * 100);

  return (
    <Card>
      <CardHeader><CardTitle>Resumen</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">IVA ({ivaPercent}%)</span>
          <span>{formatCurrency(iva)}</span>
        </div>
        <div className="flex justify-between text-lg font-bold pt-2 border-t">
          <span>Total</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </CardContent>
    </Card>
  );
}

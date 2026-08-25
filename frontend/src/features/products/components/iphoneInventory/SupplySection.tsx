import { ShoppingCart, AlertCircle, Package, Search } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { ProviderSelect } from '../../components/stock/ProviderSelect';
import type { IPhoneFormData } from '../../types/iphoneInventory/inventory.types';

interface SupplySectionProps {
  formData: IPhoneFormData;
  errors: Record<string, string>;
  onFieldChange: (field: keyof IPhoneFormData, value: any) => void;
}

export const SupplySection = ({ formData, errors, onFieldChange }: SupplySectionProps) => (
  <Card>
    <CardContent className="p-5 space-y-4">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <ShoppingCart size={18} className="text-primary" />
        <h2 className="text-sm font-bold text-foreground">3. Abastecimiento</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ProviderSelect value={formData.proveedor_id} onChange={(v) => onFieldChange('proveedor_id', v)} />
        <div className="space-y-1">
          <Label htmlFor="purchaseDate" className="text-xs font-semibold">Fecha de compra</Label>
          <Input id="purchaseDate" type="date" value={formData.purchaseDate} onChange={(e) => onFieldChange('purchaseDate', e.target.value)} className="h-9 text-sm" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="purchaseCost" className="text-xs font-semibold">Costo de compra (USD)</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
            <Input id="purchaseCost" type="number" step="0.01" value={formData.purchaseCost} onChange={(e) => onFieldChange('purchaseCost', e.target.value)} placeholder="0.00" className="h-9 pl-7 text-sm" />
          </div>
          {errors.purchaseCost && <p className="text-[10px] text-destructive flex items-center gap-1"><AlertCircle size={12} /> {errors.purchaseCost}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="stock_actual" className="text-xs font-semibold flex items-center gap-1.5">
            <Package size={12} /> Cantidad disponible
          </Label>
          <Input id="stock_actual" type="number" min="0" value={formData.stock_actual} onChange={(e) => onFieldChange('stock_actual', e.target.value)} placeholder="1" className="h-9 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-semibold flex items-center gap-1.5">
            <Search size={12} /> ¿Es por encargo?
          </Label>
          <div className="flex gap-2">
            <button type="button" onClick={() => onFieldChange('por_encargo', false)}
              className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg border transition-all ${!formData.por_encargo ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
              En stock
            </button>
            <button type="button" onClick={() => onFieldChange('por_encargo', true)}
              className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg border transition-all ${formData.por_encargo ? 'border-amber-500 bg-amber-500/5 text-amber-600' : 'border-border text-muted-foreground hover:border-amber-400'}`}>
              Por encargo
            </button>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
);

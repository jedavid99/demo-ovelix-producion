import { useMemo } from 'react';
import { Tag, Percent, PackagePlus, Plus, X } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { calcSalePrice, calcAccesoriosTotal } from '../../constants/iphoneInventory/inventory.constants';
import type { IPhoneFormData } from '../../types/iphoneInventory/inventory.types';

interface SalesInfoSectionProps {
  formData: IPhoneFormData;
  onFieldChange: (field: keyof IPhoneFormData, value: any) => void;
}

export const SalesInfoSection = ({ formData, onFieldChange }: SalesInfoSectionProps) => {
  const precioVenta = useMemo(
    () => calcSalePrice(formData.purchaseCost, formData.taxRate, formData.accesorios),
    [formData.purchaseCost, formData.taxRate, formData.accesorios],
  );

  const costo = parseFloat(formData.purchaseCost) || 0;
  const ganancia = parseFloat(formData.taxRate) || 0;
  const accTotal = calcAccesoriosTotal(formData.accesorios);

  const addAccesorio = () => {
    onFieldChange('accesorios', [...formData.accesorios, { nombre: '', precio: '0' }]);
  };

  const removeAccesorio = (idx: number) => {
    onFieldChange('accesorios', formData.accesorios.filter((_, i) => i !== idx));
  };

  const updateAccesorio = (idx: number, field: 'nombre' | 'precio', value: string) => {
    const updated = formData.accesorios.map((a, i) => i === idx ? { ...a, [field]: value } : a);
    onFieldChange('accesorios', updated);
  };

  return (
    <Card>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Tag size={18} className="text-primary" />
          <h2 className="text-sm font-bold text-foreground">4. Información de venta</h2>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <Percent size={12} /> % de ganancia
            </Label>
            <Input type="number" step="1" min="0" value={formData.taxRate} onChange={(e) => onFieldChange('taxRate', e.target.value)} placeholder="20" className="h-9 text-sm" />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold flex items-center gap-1.5">
                <PackagePlus size={12} /> Accesorios incluidos
              </Label>
              <button type="button" onClick={addAccesorio} className="flex items-center gap-1 text-[10px] text-primary hover:text-primary/80 font-medium transition-colors">
                <Plus size={12} /> Agregar
              </button>
            </div>

            {formData.accesorios.length === 0 && (
              <p className="text-[10px] text-muted-foreground italic">Sin accesorios</p>
            )}

            <div className="space-y-1.5">
              {formData.accesorios.map((acc, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <Input value={acc.nombre} onChange={(e) => updateAccesorio(idx, 'nombre', e.target.value)} placeholder="Nombre del accesorio" className="h-8 text-xs flex-1" />
                  <div className="relative w-24">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-[10px]">$</span>
                    <Input type="number" step="0.01" min="0" value={acc.precio} onChange={(e) => updateAccesorio(idx, 'precio', e.target.value)} className="h-8 text-xs pl-5" />
                  </div>
                  <button type="button" onClick={() => removeAccesorio(idx)} className="p-1 text-muted-foreground hover:text-destructive transition-colors shrink-0">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-muted/50 border border-border space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Costo base</span>
              <span className="font-medium text-foreground">${costo.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">+ Ganancia ({ganancia}%)</span>
              <span className="font-medium text-emerald-600">+${(costo * ganancia / 100).toFixed(2)}</span>
            </div>
            {accTotal > 0 && (
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground">+ Accesorios ({formData.accesorios.length})</span>
                <span className="font-medium text-amber-600">+${accTotal.toFixed(2)}</span>
              </div>
            )}
            <div className="border-t border-border pt-2 flex justify-between items-center">
              <span className="text-xs font-semibold text-foreground">Precio de venta</span>
              <span className="text-lg font-bold text-primary">${precioVenta}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

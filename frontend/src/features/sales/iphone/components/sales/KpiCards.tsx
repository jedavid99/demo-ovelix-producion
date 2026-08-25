import { Smartphone, Package, ShoppingCart } from 'lucide-react';

interface KpiCardsProps {
  totalProducts: number;
  totalStock: number;
  cartCount: number;
}

export const KpiCards = ({ totalProducts, totalStock, cartCount }: KpiCardsProps) => (
  <div className="grid grid-cols-3 gap-2">
    <div className="flex items-center gap-3 bg-card rounded-xl border border-border/60 px-3 py-2.5 shadow-sm">
      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500/10 to-blue-600/5 flex items-center justify-center">
        <Smartphone size={16} className="text-blue-600" />
      </div>
      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Modelos</p>
        <p className="text-lg font-bold text-foreground leading-tight">{totalProducts}</p>
      </div>
    </div>

    <div className="flex items-center gap-3 bg-card rounded-xl border border-border/60 px-3 py-2.5 shadow-sm">
      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 flex items-center justify-center">
        <Package size={16} className="text-emerald-600" />
      </div>
      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Unidades</p>
        <p className="text-lg font-bold text-foreground leading-tight">{totalStock}</p>
      </div>
    </div>

    <div className="flex items-center gap-3 bg-card rounded-xl border border-border/60 px-3 py-2.5 shadow-sm">
      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500/10 to-violet-600/5 flex items-center justify-center">
        <ShoppingCart size={16} className="text-violet-600" />
      </div>
      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">En carrito</p>
        <p className="text-lg font-bold text-foreground leading-tight">{cartCount}</p>
      </div>
    </div>
  </div>
);

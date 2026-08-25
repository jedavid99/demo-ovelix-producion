import { useState, useEffect, useMemo } from 'react';
import { ShoppingCart } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { toast } from '@/shared/components/ui/use-toast';
import { stockService } from '@/services/stockService';
import { saleService } from '@/services/saleService';
import { clientService } from '@/services/clientService';
import { calculateTotals } from '../../constants/sales/sales.constants';
import { StepIndicator } from '../../components/sales/StepIndicator';
import { KpiCards } from '../../components/sales/KpiCards';
import { ProductCatalog } from '../../components/sales/ProductCatalog';
import { CartView } from '../../components/sales/CartView';
import { EmptyCart } from '../../components/sales/EmptyCart';
import { CustomerInfoForm } from '../../components/sales/CustomerInfoForm';
import { PaymentReview } from '../../components/sales/PaymentReview';
import type { CartItem, IPhoneProduct, CustomerInfo, InsurancePlan } from '../../types/sales/sales.types';
import type { StockItem } from '@/types/stock.types';

function stockToProduct(item: StockItem): IPhoneProduct {
  const notas = item.notas || '';
  const color = notas.match(/Color:\s*([^|]+)/)?.[1]?.trim() || '';
  const capacidad = notas.match(/Capacidad:\s*([^|]+)/)?.[1]?.trim() || '';
  const images = item.imagen_url ? item.imagen_url.split(',').filter(Boolean) : [];
  return {
    id: item.id,
    name: item.nombre,
    model: item.modelo || '',
    price: Number(item.precio_venta) || 0,
    storage: capacidad,
    color,
    stock: item.stock_actual <= 0 ? 'out' : item.stock_actual <= 3 ? 'low' : 'in',
    quantity: item.stock_actual,
    images,
  };
}

export default function SalesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({ dni: '', nombre: '', telefono: '' });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [insuranceSelection, setInsuranceSelection] = useState<Record<string, string>>({});
  const [products, setProducts] = useState<IPhoneProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const insurancePlans: InsurancePlan[] = [];
  const { subtotal, tax, insuranceTotal, total } = calculateTotals(cart, insurancePlans, insuranceSelection);

  useEffect(() => {
    stockService.list({ limit: 500, estado: 'activo' })
      .then((res) => {
        const raw = (res as any)?.data?.data ?? (res as any)?.data ?? [];
        const all: StockItem[] = Array.isArray(raw) ? raw : [];
        const iphones = all
          .filter(i => i.tipo_producto === 'equipo' && (
            (i.categoria || '').toLowerCase() === 'iphones' ||
            (i.marca || '').toLowerCase() === 'apple' ||
            (i.modelo || '').toLowerCase().includes('iphone') ||
            (i.nombre || '').toLowerCase().includes('iphone')
          ))
          .map(stockToProduct);
        setProducts(iphones);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    const q = searchQuery.toLowerCase();
    return products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.model.toLowerCase().includes(q) ||
      p.color.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const totalStock = products.reduce((s, p) => s + (p.quantity || 0), 0);

  const addToCart = (phone: IPhoneProduct) => {
    if (phone.stock === 'out') return;
    const existing = cart.find(c => c.producto_id === phone.id);
    if (existing) {
      const maxQty = phone.quantity || 1;
      if (existing.quantity >= maxQty) {
        toast({ title: 'Sin stock', description: `Solo hay ${maxQty} unidades disponibles`, variant: 'destructive' });
        return;
      }
      setCart(cart.map(c => c.id === existing.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, {
        id: `${phone.id}-${Date.now()}`,
        producto_id: phone.id,
        model: phone.name,
        price: phone.price,
        storage: phone.storage,
        color: phone.color,
        quantity: 1,
      }]);
    }
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(cart.map(item =>
      item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
    ));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;
    setProcessing(true);
    try {
      // 1. Find or create client
      let clienteId: string | undefined;
      try {
        const clientRes = await clientService.list({ search: customerInfo.dni, limit: 5 });
        const clients = (clientRes as any)?.data?.data ?? (clientRes as any)?.data ?? [];
        const existing = Array.isArray(clients) ? clients.find((c: any) => c.dni === customerInfo.dni) : null;
        if (existing) {
          clienteId = existing.id;
        } else {
          const newClient = await clientService.create({
            nombre_completo: customerInfo.nombre,
            telefono: customerInfo.telefono || 'Sin teléfono',
            dni: customerInfo.dni,
          });
          clienteId = newClient.id;
        }
      } catch {
        // If client creation fails, proceed without client
      }

      // 2. Create sale
      const metodoPago = paymentMethod === 'card' ? 'tarjeta' : paymentMethod === 'cash' ? 'efectivo' : 'transferencia';
      const sale = await saleService.create({
        cliente_id: clienteId,
        items: cart.map(item => ({
          producto_id: item.producto_id,
          producto_nombre: item.model,
          cantidad: item.quantity,
          precio_unitario: item.price,
          subtotal: item.price * item.quantity,
        })),
        total,
        metodo_pago: metodoPago as any,
        monto_recibido: total,
        cambio: 0,
      });

      // 3. Decrement stock for each item
      for (const item of cart) {
        try {
          await stockService.adjust({
            item_id: item.producto_id,
            tipo: 'salida',
            cantidad: item.quantity,
            motivo: `Venta iPhone - Cliente: ${customerInfo.nombre} (DNI: ${customerInfo.dni})`,
          });
        } catch {}
      }

      toast({ title: 'Venta completada', description: `Total: $${total.toFixed(2)}` });
      setCart([]);
      setCustomerInfo({ dni: '', nombre: '', telefono: '' });
      setCurrentStep(1);
    } catch (err: any) {
      toast({ title: 'Error', description: err?.message || 'No se pudo completar la venta', variant: 'destructive' });
    } finally {
      setProcessing(false);
    }
  };

  const stepLabels = ['Catálogo', 'Carrito', 'Cliente', 'Pago'];

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">Ventas iPhone</h1>
          <p className="text-xs text-muted-foreground">Flujo de ventas con inventario en tiempo real</p>
        </div>
        <Badge variant={cart.length > 0 ? 'default' : 'outline'} className="gap-1">
          <ShoppingCart size={12} />
          {cart.length}
        </Badge>
      </div>

      {currentStep === 1 && <KpiCards totalProducts={products.length} totalStock={totalStock} cartCount={cart.length} />}

      <StepIndicator currentStep={currentStep} onStepClick={setCurrentStep} labels={stepLabels} />

      {currentStep === 1 && (
        <ProductCatalog
          products={filteredProducts}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddToCart={addToCart}
          cartLength={cart.length}
          onContinue={() => setCurrentStep(2)}
          loading={loading}
        />
      )}

      {currentStep === 2 && (
        cart.length > 0 ? (
          <CartView
            cart={cart}
            insurancePlans={insurancePlans}
            insuranceSelection={insuranceSelection}
            subtotal={subtotal}
            tax={tax}
            insuranceTotal={insuranceTotal}
            total={total}
            onUpdateQuantity={updateQuantity}
            onRemove={removeFromCart}
            onInsuranceSelect={(itemId, planId) =>
              setInsuranceSelection({ ...insuranceSelection, [itemId]: planId })
            }
            onContinue={() => setCurrentStep(3)}
            onBack={() => setCurrentStep(1)}
          />
        ) : (
          <EmptyCart onContinueShopping={() => setCurrentStep(1)} />
        )
      )}

      {currentStep === 3 && (
        <CustomerInfoForm
          customerInfo={customerInfo}
          onUpdate={setCustomerInfo}
          onBack={() => setCurrentStep(2)}
          onContinue={() => setCurrentStep(4)}
        />
      )}

      {currentStep === 4 && (
        <PaymentReview
          cart={cart}
          customerInfo={customerInfo}
          paymentMethod={paymentMethod}
          subtotal={subtotal}
          tax={tax}
          insuranceTotal={insuranceTotal}
          total={total}
          onPaymentChange={setPaymentMethod}
          onBack={() => setCurrentStep(3)}
          onComplete={handleCompleteSale}
          processing={processing}
        />
      )}
    </div>
  );
}

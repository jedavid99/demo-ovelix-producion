import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { purchaseOrdersApi, type OrderProvider, type OrderProduct } from '../../services/purchaseOrdersApi';
import { settingsApi } from '@/features/settings/services/settingsApi';
import { toast } from '@/shared/components/ui/use-toast';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

function createEmptyItem(): OrderItem {
  const id = Date.now().toString() + Math.random().toString(36).slice(2, 6);
  return { id, productId: '', productName: '', quantity: 1, unitPrice: 0, subtotal: 0 };
}

export function useOrderForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [orderNumber, setOrderNumber] = useState('');
  const [providerId, setProviderId] = useState('');
  const [issueDate, setIssueDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [deliveryDate, setDeliveryDate] = useState('');
  const [status, setStatus] = useState('Pendiente');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<OrderItem[]>([createEmptyItem()]);
  const [providers, setProviders] = useState<OrderProvider[]>([]);
  const [products, setProducts] = useState<OrderProduct[]>([]);
  const [ivaRate, setIvaRate] = useState(0.21);

  useEffect(() => {
    purchaseOrdersApi.getProviders().then(setProviders).catch(() => {});
    purchaseOrdersApi.getProducts().then(setProducts).catch(() => {});
    settingsApi.getTaxRates()
      .then((rates: { nombre: string; porcentaje: number; activo: boolean }[]) => {
        const iva = rates.find(r => r.nombre.toUpperCase().includes('IVA') && r.activo);
        if (iva) setIvaRate(iva.porcentaje / 100);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isEditing && id) {
      setLoading(true);
      purchaseOrdersApi.getById(id)
        .then(data => {
          setOrderNumber(data.orderNumber);
          setProviderId(data.providerId);
          setIssueDate(format(new Date(data.issueDate), 'yyyy-MM-dd'));
          setDeliveryDate(data.deliveryDate ? format(new Date(data.deliveryDate), 'yyyy-MM-dd') : '');
          setStatus(data.status);
          setNotes(data.notes || '');
          setItems(data.items.length > 0 ? data.items.map(item => ({
            id: item.id,
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          })) : [createEmptyItem()]);
        })
        .catch(() => {
          toast({ title: 'Error', description: 'No se pudo cargar la orden.', variant: 'destructive' });
          navigate('/providers/orders');
        })
        .finally(() => setLoading(false));
    } else {
      setOrderNumber(`#OC-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`);
    }
  }, [isEditing, id]);

  const addItem = () => setItems(prev => [...prev, createEmptyItem()]);

  const removeItem = (itemId: string) => {
    if (items.length > 1) setItems(prev => prev.filter(item => item.id !== itemId));
  };

  const updateItem = (itemId: string, field: keyof OrderItem, value: string | number) => {
    setItems(prev => prev.map(item => {
      if (item.id !== itemId) return item;
      const updated = { ...item, [field]: value };
      if (field === 'productId') {
        const product = products.find(p => p.id === value);
        updated.productName = product?.nombre || '';
        updated.unitPrice = product ? Number(product.costo_unitario) : 0;
        updated.subtotal = updated.quantity * updated.unitPrice;
      }
      if (field === 'quantity' || field === 'unitPrice') {
        updated.subtotal = (updated.quantity || 0) * (updated.unitPrice || 0);
      }
      return updated;
    }));
  };

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const iva = subtotal * ivaRate;
  const total = subtotal + iva;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!providerId) newErrors.providerId = 'El proveedor es requerido';
    if (!deliveryDate) newErrors.deliveryDate = 'La fecha de entrega es requerida';
    if (items.length === 0) {
      newErrors.items = 'Debe agregar al menos un producto';
    } else {
      items.forEach((item, index) => {
        if (!item.productId && !item.productName) newErrors[`item-${index}-product`] = 'El producto es requerido';
        if (item.quantity <= 0) newErrors[`item-${index}-quantity`] = 'La cantidad debe ser mayor a 0';
        if (item.unitPrice <= 0) newErrors[`item-${index}-price`] = 'El precio debe ser mayor a 0';
      });
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        proveedor_id: providerId,
        fecha_entrega_estimada: deliveryDate || null,
        notas: notes || null,
        items: items.map(item => ({
          stock_item_id: item.productId || null,
          nombre_producto: item.productName || `Producto ${item.productId}`,
          cantidad: item.quantity,
          precio_unitario: item.unitPrice,
        })),
      };

      if (isEditing && id) {
        await purchaseOrdersApi.update(id, { ...payload, estado: status.toLowerCase() });
        toast({ title: 'Orden actualizada', description: 'La orden se actualizó correctamente.' });
      } else {
        await purchaseOrdersApi.create(payload);
        toast({ title: 'Orden creada', description: 'La orden se creó correctamente.' });
      }
      navigate('/providers/orders');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Error al guardar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return {
    loading, saving, isEditing, errors, orderNumber, providerId, issueDate, deliveryDate, status, notes, items,
    subtotal, iva, total, providers, products, ivaRate,
    setOrderNumber, setProviderId, setIssueDate, setDeliveryDate, setStatus, setNotes,
    addItem, removeItem, updateItem, handleSubmit, navigate,
  };
}

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import { toast } from '@/shared/components/ui/use-toast';
import { useUpload } from '@/shared/hooks/useUpload';
import { stockService } from '@/services/stockService';
import { DeviceSpecsSection } from '../../components/iphoneInventory/DeviceSpecsSection';
import { IdentificationSection } from '../../components/iphoneInventory/IdentificationSection';
import { SupplySection } from '../../components/iphoneInventory/SupplySection';
import { SalesInfoSection } from '../../components/iphoneInventory/SalesInfoSection';
import { MultimediaSection } from '../../components/iphoneInventory/MultimediaSection';
import { ActionButtons } from '../../components/iphoneInventory/ActionButtons';
import { INITIAL_FORM_DATA, validateInventory, calcSalePrice } from '../../constants/iphoneInventory/inventory.constants';
import type { IPhoneFormData } from '../../types/iphoneInventory/inventory.types';
import type { StockItem } from '@/types/stock.types';

function parseNotas(notas: string) {
  return {
    color: notas.match(/Color:\s*([^|]+)/)?.[1]?.trim() || '',
    capacidad: notas.match(/Capacidad:\s*([^|]+)/)?.[1]?.trim() || '',
    imei1: notas.match(/IMEI:\s*([^|/]+)/)?.[1]?.trim() || '',
    imei2: notas.match(/IMEI:\s*[^/]+\/\s*([^|]+)/)?.[1]?.trim() || '',
    serial: notas.match(/Serie:\s*([^|]+)/)?.[1]?.trim() || '',
    ganancia: notas.match(/Ganancia:\s*([^|]+)/)?.[1]?.trim() || '20',
    accesoriosRaw: notas.match(/Accesorios:\s*(.+?)$/)?.[1]?.trim() || '',
  }
}

function parseAccesorios(raw: string): Array<{ nombre: string; precio: string }> {
  if (!raw) return []
  return raw.split(',').map(a => {
    const match = a.trim().match(/^(.+?)\s*\(\$?([\d.]+)\)$/)
    if (match) return { nombre: match[1].trim(), precio: match[2] }
    return { nombre: a.trim(), precio: '0' }
  })
}

function stockToFormData(item: StockItem): IPhoneFormData {
  const n = parseNotas(item.notas || '')
  const accesorios = parseAccesorios(n.accesoriosRaw)
  return {
    model: item.modelo || '',
    storage: n.capacidad || '',
    color: n.color || '',
    condition: 'New',
    imei1: n.imei1,
    imei2: n.imei2,
    serialNumber: n.serial,
    partNumber: '',
    proveedor_id: item.proveedor_id || '',
    supplier: '',
    purchaseDate: item.fecha_ingreso?.split('T')[0] || new Date().toISOString().split('T')[0],
    purchaseCost: String(item.costo_unitario || ''),
    retailPrice: String(item.precio_venta || ''),
    taxRate: n.ganancia,
    categoria: item.categoria || 'iphones',
    stock_actual: String(item.stock_actual || 1),
    por_encargo: item.por_encargo,
    accesorios,
  }
}

export default function InventoryPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState<IPhoneFormData>(INITIAL_FORM_DATA);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [autoSaveTime] = useState('14:24');
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { upload } = useUpload({ folder: 'inventory/iphone' });

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    stockService.getById(id)
      .then((item) => {
        setFormData(stockToFormData(item));
        if (item.imagen_url) setUploadedPhotos(item.imagen_url.split(',').filter(Boolean));
      })
      .catch(() => toast({ title: 'Error', description: 'No se pudo cargar el producto', variant: 'destructive' }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleInputChange = (field: keyof IPhoneFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (const file of Array.from(files)) {
      const result = await upload(file);
      if (result) setUploadedPhotos((prev) => [...prev, result.url]);
    }
    e.target.value = '';
  };

  const removePhoto = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    const newErrors = validateInventory(formData);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsSaving(true);
    try {
      const precioVenta = calcSalePrice(formData.purchaseCost, formData.taxRate, formData.accesorios);
      const accNotas = formData.accesorios.filter(a => a.nombre).map(a => `${a.nombre}${a.precio && a.precio !== '0' ? ` ($${a.precio})` : ''}`).join(', ');
      const notasAccesorios = accNotas ? ` | Accesorios: ${accNotas}` : '';
      const notas = `Color: ${formData.color} | Capacidad: ${formData.storage} | IMEI: ${formData.imei1}${formData.imei2 ? ` / ${formData.imei2}` : ''} | Serie: ${formData.serialNumber} | Ganancia: ${formData.taxRate}%${notasAccesorios}`;

      const payload = {
        codigo: isEdit ? undefined : `IPHONE-${Date.now().toString(36).toUpperCase()}`,
        nombre: `${formData.model} ${formData.storage} ${formData.color}`,
        descripcion: `${formData.condition === 'New' ? 'Nuevo' : 'Reacondicionado'} - IMEI: ${formData.imei1}`,
        categoria: 'iphones',
        tipo_producto: 'equipo',
        categoria_dispositivo: 'smartphones',
        marca: 'Apple',
        modelo: formData.model,
        imagen_url: uploadedPhotos.length > 0 ? uploadedPhotos.join(',') : undefined,
        canal_venta: [],
        por_encargo: formData.por_encargo,
        stock_actual: parseInt(formData.stock_actual) || 1,
        stock_minimo: 1,
        costo_unitario: parseFloat(formData.purchaseCost) || 0,
        precio_venta: parseFloat(precioVenta) || 0,
        proveedor_id: formData.proveedor_id || undefined,
        notas,
      }

      if (isEdit && id) {
        await stockService.update(id, payload);
        toast({ title: 'Actualizado', description: `${formData.model} actualizado correctamente` });
      } else {
        await stockService.create(payload as any);
        toast({ title: 'Éxito', description: `${formData.model} agregado al inventario` });
      }
      navigate('/stock/iphone');
    } catch (err: any) {
      toast({ title: 'Error', description: err?.message || 'No se pudo guardar', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted p-4 md:p-6 flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Cargando producto...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted  p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {isEdit ? 'Editar iPhone' : 'Agregar iPhone al Inventario'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isEdit ? 'Modifica las especificaciones del producto' : 'Completa las especificaciones técnicas y financieras para el nuevo stock.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate('/stock/iphone')}>Cancelar</Button>
            <Button onClick={handleSubmit} size="sm" disabled={isSaving}>
              {isSaving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Confirmar y agregar'}
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <DeviceSpecsSection formData={formData} errors={errors} onFieldChange={handleInputChange} />
            <IdentificationSection formData={formData} errors={errors} onFieldChange={handleInputChange} />
            <SupplySection formData={formData} errors={errors} onFieldChange={handleInputChange} />
          </div>
          <div className="space-y-4">
            <SalesInfoSection formData={formData} onFieldChange={handleInputChange} />
            <MultimediaSection uploadedPhotos={uploadedPhotos} onPhotoUpload={handlePhotoUpload} onRemovePhoto={removePhoto} />
            <ActionButtons isSaving={isSaving} autoSaveTime={autoSaveTime} onSubmit={handleSubmit} onNavigateInsurance={() => navigate('/stock/iphone-insurance')} />
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, UserPlus, Truck, Loader2, Phone, Mail, MapPin, Package, Trash2, Eye, Box, ArrowUpDown, User, CreditCard } from 'lucide-react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { toast } from '@/shared/components/ui/use-toast';
import { providersApi, type Provider } from '@/services/providersService';
import { formatCurrency } from '@/utils/currency';

type ProviderStockItem = { id: string; nombre: string; codigo: string; stock_actual: number; precio_venta?: number; costo_unitario?: number };

export default function Providers() {
  const navigate = useNavigate();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [detailProvider, setDetailProvider] = useState<Provider | null>(null);
  const [productsProvider, setProductsProvider] = useState<Provider | null>(null);
  const [providerProducts, setProviderProducts] = useState<ProviderStockItem[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [sortField, setSortField] = useState<'nombre' | 'stock_actual' | 'precio_venta'>('nombre');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [searchProduct, setSearchProduct] = useState('');

  const fetchProviders = useCallback(async () => {
    try {
      const data = await providersApi.list(searchTerm || undefined);
      setProviders(data);
    } catch {
      toast({ title: 'Error', description: 'No se pudieron cargar los proveedores.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(fetchProviders, 300);
    return () => clearTimeout(t);
  }, [fetchProviders]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await providersApi.delete(deleteId);
      toast({ title: 'Proveedor eliminado', description: 'Se eliminó correctamente.' });
      setProviders(prev => prev.filter(p => p.id !== deleteId));
      setDeleteId(null);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'No se puede eliminar';
      toast({ title: 'Error', description: Array.isArray(msg) ? msg.join(', ') : msg, variant: 'destructive' });
    } finally {
      setIsDeleting(false);
    }
  };

  const openProducts = async (provider: Provider) => {
    setProductsProvider(provider);
    setLoadingProducts(true);
    setSearchProduct('');
    try {
      const data = await providersApi.getById(provider.id);
      setProviderProducts(data.stockItems || []);
    } catch {
      toast({ title: 'Error', description: 'No se pudieron cargar los productos.', variant: 'destructive' });
      setProductsProvider(null);
    } finally {
      setLoadingProducts(false);
    }
  };

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const filteredProducts = providerProducts
    .filter(p => !searchProduct || p.nombre.toLowerCase().includes(searchProduct.toLowerCase()) || p.codigo.toLowerCase().includes(searchProduct.toLowerCase()))
    .sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortField === 'nombre') return a.nombre.localeCompare(b.nombre) * dir;
      if (sortField === 'stock_actual') return (a.stock_actual - b.stock_actual) * dir;
      return ((a.precio_venta || 0) - (b.precio_venta || 0)) * dir;
    });

  const total = providers.length;
  const activos = providers.filter(p => p.activo).length;
  const sumItems = providers.reduce((s, p) => s + (p._count?.stockItems || 0), 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="min-h-screen bg-muted p-4 md:p-6"
    >
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 rounded-xl bg-primary/20 blur-md" />
              <div className="relative p-2 rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/25">
                <Truck size={16} strokeWidth={2.5} />
              </div>
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-foreground">Proveedores</h1>
              <p className="text-xs text-muted-foreground">Gestioná los proveedores de hardware y servicios</p>
            </div>
          </div>
          <Button onClick={() => navigate('/providers/add')} size="sm" className="h-8 gap-1.5 text-xs font-medium shadow-sm">
            <UserPlus size={14} /> Nuevo proveedor
          </Button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total', value: total, color: 'text-primary' },
            { label: 'Activos', value: activos, color: 'text-emerald-600' },
            { label: 'Items asociados', value: sumItems, color: 'text-orange-500' },
          ].map((kpi, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-card rounded-xl border border-border/60 shadow-sm p-3"
            >
              <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{kpi.label}</p>
              <p className={`text-xl font-black mt-0.5 ${kpi.color}`}>{kpi.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Search */}
        <Card>
          <CardContent className="p-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
              <input
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Buscar por nombre, contacto o ciudad..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
              />
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={20} className="animate-spin text-muted-foreground" />
          </div>
        ) : providers.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-xl border border-border/60">
            <Truck size={32} className="mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-sm font-semibold text-foreground">Sin proveedores</p>
            <p className="text-xs text-muted-foreground mt-1">Agregá tu primer proveedor para comenzar</p>
            <Button onClick={() => navigate('/providers/add')} size="sm" className="mt-4 h-8 text-xs">
              <UserPlus size={13} className="mr-1.5" /> Agregar proveedor
            </Button>
          </div>
        ) : (
          <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border/40 bg-muted/30">
                    <th className="text-left px-4 py-2.5 font-bold text-muted-foreground">Nombre</th>
                    <th className="text-left px-4 py-2.5 font-bold text-muted-foreground hidden md:table-cell">Contacto</th>
                    <th className="text-left px-4 py-2.5 font-bold text-muted-foreground hidden lg:table-cell">Teléfono</th>
                    <th className="text-left px-4 py-2.5 font-bold text-muted-foreground hidden lg:table-cell">Email</th>
                    <th className="text-left px-4 py-2.5 font-bold text-muted-foreground hidden xl:table-cell">Ciudad</th>
                    <th className="text-center px-4 py-2.5 font-bold text-muted-foreground">Items</th>
                    <th className="text-right px-4 py-2.5 font-bold text-muted-foreground">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {providers.map(provider => (
                    <tr
                      key={provider.id}
                      className="border-b border-border/30 hover:bg-muted/30 transition-colors group"
                    >
                      <td className="px-4 py-2.5">
                        <div>
                          <span className="font-semibold text-foreground">{provider.nombre}</span>
                          {provider.cuit && (
                            <span className="block text-[10px] text-muted-foreground font-mono">CUIT: {provider.cuit}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground hidden md:table-cell">
                        {provider.contacto || '—'}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground hidden lg:table-cell">
                        {provider.telefono || '—'}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground hidden lg:table-cell">
                        {provider.email || '—'}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground hidden xl:table-cell">
                        {provider.ciudad || '—'}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <Badge variant="outline" className="text-[10px] font-mono">
                          {provider._count?.stockItems || 0}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            title="Ver productos"
                            onClick={() => openProducts(provider)}
                          >
                            <Box size={13} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => setDetailProvider(provider)}
                          >
                            <Eye size={13} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                            onClick={() => { setDeleteId(provider.id); }}
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Detail Modal */}
        {detailProvider && createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setDetailProvider(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="bg-card border border-border rounded-2xl shadow-2xl w-full mx-4 max-h-[85vh] flex flex-col overflow-hidden"
              style={{ maxWidth: '28rem' }}
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="relative px-5 pt-5 pb-4 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-b border-border/50">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center text-primary font-black text-base tracking-tight shrink-0">
                      {detailProvider.nombre.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-foreground truncate">{detailProvider.nombre}</h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${detailProvider.activo ? 'bg-emerald-500' : 'bg-red-400'}`} />
                        <span className="text-[10px] text-muted-foreground">{detailProvider.activo ? 'Activo' : 'Inactivo'}</span>
                        {detailProvider.cuit && <span className="text-[10px] text-muted-foreground ml-1">• CUIT {detailProvider.cuit}</span>}
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 rounded-lg shrink-0" onClick={() => setDetailProvider(null)}>
                    <span className="text-xs">✕</span>
                  </Button>
                </div>
                {/* Quick actions */}
                {(detailProvider.telefono || detailProvider.email) && (
                  <div className="flex gap-2 mt-3">
                    {detailProvider.telefono && (
                      <a href={`tel:${detailProvider.telefono}`} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-background/80 border border-border/50 text-xs font-medium text-foreground hover:bg-muted transition-colors">
                        <Phone size={11} className="text-muted-foreground" /> Llamar
                      </a>
                    )}
                    {detailProvider.email && (
                      <a href={`mailto:${detailProvider.email}`} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-background/80 border border-border/50 text-xs font-medium text-foreground hover:bg-muted transition-colors">
                        <Mail size={11} className="text-muted-foreground" /> Email
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-xs">

                {/* Contact */}
                {(detailProvider.contacto || detailProvider.dni || detailProvider.telefono || detailProvider.email) && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Contacto</p>
                    <div className="space-y-1.5">
                      {detailProvider.contacto && (
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-md bg-muted flex items-center justify-center shrink-0"><User size={11} className="text-muted-foreground" /></div>
                          <span className="font-semibold text-foreground">{detailProvider.contacto}</span>
                        </div>
                      )}
                      {detailProvider.dni && (
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-md bg-muted flex items-center justify-center shrink-0"><CreditCard size={11} className="text-muted-foreground" /></div>
                          <span className="font-mono text-muted-foreground">{detailProvider.dni}</span>
                        </div>
                      )}
                      {detailProvider.telefono && (
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-md bg-muted flex items-center justify-center shrink-0"><Phone size={11} className="text-muted-foreground" /></div>
                          <span className="font-mono text-muted-foreground">{detailProvider.telefono}</span>
                        </div>
                      )}
                      {detailProvider.email && (
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-md bg-muted flex items-center justify-center shrink-0"><Mail size={11} className="text-muted-foreground" /></div>
                          <span className="text-muted-foreground truncate">{detailProvider.email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Address */}
                {(detailProvider.direccion || detailProvider.ciudad || detailProvider.provincia || detailProvider.codigo_postal) && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Ubicación</p>
                    <div className="flex items-start gap-2.5">
                      <div className="w-6 h-6 rounded-md bg-muted flex items-center justify-center shrink-0 mt-0.5"><MapPin size={11} className="text-muted-foreground" /></div>
                      <div>
                        {detailProvider.direccion && <p className="font-semibold text-foreground">{detailProvider.direccion}</p>}
                        <p className="text-muted-foreground">
                          {[detailProvider.ciudad, detailProvider.provincia].filter(Boolean).join(', ')}
                          {detailProvider.codigo_postal ? ` (${detailProvider.codigo_postal})` : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Commerce */}
                {(detailProvider.tipo_mercancia || detailProvider.terminos_envio || detailProvider.tiempo_entrega || detailProvider.formas_pago) && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Comercio</p>
                    <div className="grid grid-cols-2 gap-2">
                      {detailProvider.tipo_mercancia && (
                        <div className="col-span-2 bg-muted/40 rounded-lg px-3 py-2">
                          <p className="text-[9px] font-bold text-muted-foreground mb-1">Mercancía</p>
                          <div className="flex flex-wrap gap-1">
                            {detailProvider.tipo_mercancia.split(',').filter(Boolean).map(t => (
                              <Badge key={t} variant="secondary" className="text-[9px] font-medium">{t}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {detailProvider.terminos_envio && (
                        <div className="bg-muted/40 rounded-lg px-3 py-2">
                          <p className="text-[9px] font-bold text-muted-foreground mb-0.5">Envío</p>
                          <p className="text-foreground font-medium">
                            {detailProvider.terminos_envio === 'retiro' ? 'Retiro en local' : detailProvider.terminos_envio === 'envio' ? 'Envío del proveedor' : 'Ambas opciones'}
                          </p>
                        </div>
                      )}
                      {detailProvider.tiempo_entrega && (
                        <div className="bg-muted/40 rounded-lg px-3 py-2">
                          <p className="text-[9px] font-bold text-muted-foreground mb-0.5">Entrega</p>
                          <p className="text-foreground font-medium">{detailProvider.tiempo_entrega}</p>
                        </div>
                      )}
                      {detailProvider.formas_pago && (
                        <div className="col-span-2 bg-muted/40 rounded-lg px-3 py-2">
                          <p className="text-[9px] font-bold text-muted-foreground mb-1">Formas de pago</p>
                          <div className="flex flex-wrap gap-1">
                            {detailProvider.formas_pago.split(',').filter(Boolean).map(f => (
                              <Badge key={f} variant="outline" className="text-[9px] font-medium">{f}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {detailProvider.notas && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Notas</p>
                    <p className="text-foreground bg-muted/30 rounded-lg px-3 py-2 leading-relaxed">{detailProvider.notas}</p>
                  </div>
                )}

                {/* Associated items */}
                {detailProvider.stockItems && detailProvider.stockItems.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Productos asociados</p>
                      <Badge variant="outline" className="text-[9px] font-mono">{detailProvider.stockItems.length}</Badge>
                    </div>
                    <div className="space-y-1">
                      {detailProvider.stockItems.map((item, idx) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: -4 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="flex items-center justify-between bg-muted/40 rounded-lg px-3 py-2 hover:bg-muted/60 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground truncate">{item.nombre}</p>
                            <p className="text-[10px] font-mono text-muted-foreground">{item.codigo}</p>
                          </div>
                          <div className="text-right shrink-0 ml-3">
                            <Badge variant={item.stock_actual === 0 ? 'destructive' : 'outline'} className="text-[9px] font-mono">
                              {item.stock_actual} u.
                            </Badge>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>,
          document.body
        )}

        {/* Delete Confirmation */}
        {deleteId && createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card border border-border rounded-xl shadow-xl p-5 max-w-sm w-full mx-4"
            >
              <h3 className="text-sm font-bold text-foreground mb-2">Eliminar proveedor</h3>
              <p className="text-xs text-muted-foreground mb-4">
                ¿Seguro que querés eliminar este proveedor? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setDeleteId(null)} disabled={isDeleting}>
                  Cancelar
                </Button>
                <Button variant="destructive" size="sm" className="h-8 text-xs" onClick={handleDelete} disabled={isDeleting}>
                  {isDeleting ? <Loader2 size={12} className="animate-spin" /> : 'Eliminar'}
                </Button>
              </div>
            </motion.div>
          </div>,
          document.body
        )}
        {/* Products Modal */}
        {productsProvider && createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => { setProductsProvider(null); setSearchProduct(''); }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card border border-border rounded-xl shadow-xl p-5 max-w-2xl w-full mx-4 max-h-[80vh] flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <Package size={14} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Productos de {productsProvider.nombre}</h3>
                    <p className="text-[10px] text-muted-foreground">{providerProducts.length} producto{providerProducts.length !== 1 ? 's' : ''} asociado{providerProducts.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => { setProductsProvider(null); setSearchProduct(''); }}>✕</Button>
              </div>

              <div className="relative mb-3">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={12} />
                <input
                  value={searchProduct}
                  onChange={e => setSearchProduct(e.target.value)}
                  placeholder="Buscar producto..."
                  className="w-full pl-7 pr-3 py-1.5 text-xs border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
                />
              </div>

              {loadingProducts ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 size={18} className="animate-spin text-muted-foreground" />
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-8">
                  <Box size={28} className="mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-xs text-muted-foreground">{providerProducts.length === 0 ? 'Este proveedor no tiene productos asociados' : 'No se encontraron productos'}</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto border border-border/40 rounded-lg">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-card z-10">
                      <tr className="border-b border-border/40 bg-muted/30">
                        <th className="text-left px-3 py-2 font-bold text-muted-foreground">
                          <button onClick={() => toggleSort('nombre')} className="flex items-center gap-1 hover:text-foreground transition-colors">
                            Código / Nombre <ArrowUpDown size={10} />
                          </button>
                        </th>
                        <th className="text-center px-3 py-2 font-bold text-muted-foreground">
                          <button onClick={() => toggleSort('stock_actual')} className="flex items-center gap-1 hover:text-foreground transition-colors">
                            Stock <ArrowUpDown size={10} />
                          </button>
                        </th>
                        <th className="text-right px-3 py-2 font-bold text-muted-foreground hidden sm:table-cell">
                          <button onClick={() => toggleSort('precio_venta')} className="flex items-center gap-1 hover:text-foreground transition-colors">
                            Precio <ArrowUpDown size={10} />
                          </button>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map(item => (
                        <tr key={item.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                          <td className="px-3 py-2">
                            <span className="font-mono text-muted-foreground block">{item.codigo}</span>
                            <span className="font-semibold text-foreground">{item.nombre}</span>
                          </td>
                          <td className="px-3 py-2 text-center">
                            <Badge variant={item.stock_actual === 0 ? 'destructive' : 'outline'} className="text-[10px] font-mono">
                              {item.stock_actual}
                            </Badge>
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-muted-foreground hidden sm:table-cell">
                            {item.precio_venta ? formatCurrency(item.precio_venta) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          </div>,
          document.body
        )}
      </div>
    </motion.div>
  );
}

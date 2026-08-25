import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Search, Plus, Minus, Trash2, ShoppingCart, CreditCard, Banknote, Loader2, User, Package, Building2, X, Truck, Info } from 'lucide-react'
import { toast } from '@/shared/components/ui/use-toast'
import { Button } from '@/shared/components/ui/button'
import { Badge } from '@/shared/components/ui/badge'
import { formatCurrency } from '@/utils/currency'
import { stockService } from '@/services/stockService'
import { clientService } from '@/services/clientService'
import { saleService } from '@/services/saleService'
import { downloadSaleTicket } from '@/features/sales/utils/saleTicketPDF'
import { settingsApi } from '@/features/settings/services/settingsApi'
import type { StockItem } from '@/types/stock.types'
import type { Client } from '@/types/client.types'
import type { SaleCreateItem, MetodoPago } from '@/types/sale.types'

interface CartItem {
  product: StockItem
  qty: number
  priceUsed: number
}

const PAYMENT_METHODS: { value: MetodoPago; label: string; icon: typeof Banknote }[] = [
  { value: 'efectivo', label: 'Efectivo', icon: Banknote },
  { value: 'tarjeta', label: 'Tarjeta', icon: CreditCard },
  { value: 'transferencia', label: 'Transferencia', icon: Building2 },
]

const ENCARGO_LABELS: Record<string, string> = {
  buscar_en_tienda: 'Ir a buscar a la tienda del proveedor',
  proveedor_trae: 'El proveedor lo trae',
}

type PriceMode = 'unitario' | 'mayorista'

export default function SaleAdd() {
  const navigate = useNavigate()
  const searchRef = useRef<HTMLInputElement>(null)

  const [products, setProducts] = useState<StockItem[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [query, setQuery] = useState('')
  const [selectedClientId, setSelectedClientId] = useState<string>('')
  const [paymentMethod, setPaymentMethod] = useState<MetodoPago>('efectivo')
  const [cart, setCart] = useState<CartItem[]>([])
  const [ivaRate, setIvaRate] = useState(0.21)
  const [lastAddedId, setLastAddedId] = useState<string | null>(null)

  const [priceMode, setPriceMode] = useState<PriceMode>('unitario')
  const [filterCategory, setFilterCategory] = useState<string>('')
  const [filterTipo, setFilterTipo] = useState<string>('')

  const [mostradorDni, setMostradorDni] = useState('')
  const [mostradorNombre, setMostradorNombre] = useState('')
  const [mostradorApellido, setMostradorApellido] = useState('')
  const [dniSearch, setDniSearch] = useState('')

  const isMostrador = selectedClientId === ''

  const matchedClients = useMemo(() => {
    if (!dniSearch.trim()) return []
    const q = dniSearch.trim()
    return clients.filter(c => c.dni?.includes(q) || c.nombre_completo.toLowerCase().includes(q.toLowerCase()))
  }, [dniSearch, clients])

  useEffect(() => {
    Promise.all([
      stockService.list({ estado: 'activo', limit: 500 }).catch(() => ({ data: [] as StockItem[] })),
      clientService.list({ limit: 500 }).catch(() => ({ data: [] as Client[] })),
      settingsApi.getTaxRates().catch(() => []),
    ]).then(([stockRes, clientRes, taxRates]) => {
      const stockData = stockRes?.data ?? (Array.isArray(stockRes) ? stockRes : [])
      setProducts(stockData.filter((p: StockItem) => p.stock_actual > 0 || p.por_encargo))
      const rawClients: Client[] = (clientRes as any)?.data?.data ?? (clientRes as any)?.data ?? []
      setClients((Array.isArray(rawClients) ? rawClients : []).filter((c: Client) => c.estado === 'activo'))
      const iva = taxRates?.find((r: any) => r.nombre?.toLowerCase().includes('iva') && r.activo)
      if (iva) setIvaRate(Number(iva.porcentaje) / 100)
    }).finally(() => setLoadingProducts(false))
  }, [])

  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.categoria).filter(Boolean))
    return Array.from(cats).sort()
  }, [products])

  const tipos = useMemo(() => {
    const t = new Set(products.map(p => p.tipo_producto).filter(Boolean))
    return Array.from(t).sort()
  }, [products])

  const filteredProducts = useMemo(() => {
    let result = products
    if (priceMode === 'mayorista') {
      result = result.filter(p => p.precio_mayorista && Number(p.precio_mayorista) > 0)
    }
    if (query.trim()) {
      const q = query.toLowerCase()
      result = result.filter(p =>
        p.nombre.toLowerCase().includes(q) ||
        p.codigo.toLowerCase().includes(q) ||
        p.descripcion?.toLowerCase().includes(q)
      )
    }
    if (filterCategory) {
      result = result.filter(p => p.categoria === filterCategory)
    }
    if (filterTipo) {
      result = result.filter(p => p.tipo_producto === filterTipo)
    }
    return result
  }, [query, products, filterCategory, filterTipo, priceMode])

  const getProductPrice = useCallback((product: StockItem, mode: PriceMode): number => {
    if (mode === 'mayorista' && product.precio_mayorista) {
      return Number(product.precio_mayorista)
    }
    return Number(product.precio_venta)
  }, [])

  const addToCart = useCallback((product: StockItem) => {
    if (product.por_encargo) {
      toast({
        title: 'Producto por encargo',
        description: `Consultá disponibilidad con el proveedor antes de confirmar la venta.${product.encargo_busqueda ? ` Forma de obtención: ${ENCARGO_LABELS[product.encargo_busqueda] || product.encargo_busqueda}` : ''}`,
      })
    }
    const price = getProductPrice(product, priceMode)
    setCart(prev => {
      const existing = prev.find(c => c.product.id === product.id)
      if (existing) {
        const maxQty = product.por_encargo ? Infinity : product.stock_actual
        const newQty = Math.min(existing.qty + 1, maxQty)
        return prev.map(c => c.product.id === product.id ? { ...c, qty: newQty, priceUsed: price } : c)
      }
      return [...prev, { product, qty: 1, priceUsed: price }]
    })
    setLastAddedId(product.id)
    setTimeout(() => setLastAddedId(null), 600)
  }, [priceMode, getProductPrice])

  const changeQty = useCallback((productId: string, delta: number) => {
    setCart(prev => prev.map(c => {
      if (c.product.id !== productId) return c
      const maxQty = c.product.por_encargo ? Infinity : c.product.stock_actual
      const newQty = Math.max(1, Math.min(c.qty + delta, maxQty))
      return { ...c, qty: newQty }
    }))
  }, [])

  const removeItem = useCallback((productId: string) => {
    setCart(prev => prev.filter(c => c.product.id !== productId))
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
  }, [])

  const handleSearchKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setQuery('')
      searchRef.current?.focus()
    }
  }, [])

  const subtotal = cart.reduce((sum, c) => sum + c.priceUsed * c.qty, 0)
  const iva = +(subtotal * ivaRate).toFixed(2)
  const total = +(subtotal + iva).toFixed(2)
  const cartItemCount = cart.reduce((sum, c) => sum + c.qty, 0)
  const hasEncargoInCart = cart.some(c => c.product.por_encargo)

  const selectedClient = clients.find(c => c.id === selectedClientId)

  const canSubmit = useMemo(() => {
    if (cart.length === 0) return false
    if (isMostrador) {
      return mostradorNombre.trim() !== '' && mostradorApellido.trim() !== '' && mostradorDni.trim() !== ''
    }
    return true
  }, [cart, isMostrador, mostradorNombre, mostradorApellido, mostradorDni])

  const handleSubmit = async () => {
    if (cart.length === 0) {
      toast({ title: 'Carrito vacío', description: 'Agregá productos antes de completar la venta.', variant: 'destructive' })
      return
    }

    setSubmitting(true)
    try {
      let clienteId: string | undefined = undefined

      if (selectedClientId) {
        clienteId = selectedClientId
      } else if (mostradorNombre.trim() && mostradorApellido.trim() && mostradorDni.trim()) {
        const newClient = await clientService.create({
          nombre_completo: `${mostradorNombre.trim()} ${mostradorApellido.trim()}`,
          telefono: mostradorDni.trim(),
          dni: mostradorDni.trim(),
          email: '',
        })
        const raw = (newClient as any)
        const clientId = raw?.id ?? raw?.data?.id ?? raw?.data?.data?.id
        if (clientId) {
          clienteId = String(clientId)
        }
      }

      const items: SaleCreateItem[] = cart.map(c => ({
        producto_id: c.product.id,
        producto_nombre: c.product.nombre,
        cantidad: c.qty,
        precio_unitario: c.priceUsed,
        subtotal: +(c.priceUsed * c.qty).toFixed(2),
      }))

      const saleRes = await saleService.create({
        cliente_id: clienteId,
        items,
        total,
        metodo_pago: paymentMethod,
        monto_recibido: total,
        cambio: 0,
      })

      const saleData = (saleRes as any)?.data ?? saleRes
      downloadSaleTicket({
        saleId: saleData?.id,
        numeroComprobante: saleData?.numero_comprobante,
        clientName: selectedClient?.nombre_completo || (mostradorNombre.trim() ? `${mostradorNombre.trim()} ${mostradorApellido.trim()}` : undefined),
        items: cart,
        subtotal,
        iva,
        ivaRate,
        total,
        paymentMethod,
      })

      toast({ title: 'Venta registrada', description: `Venta por ${formatCurrency(total)} creada correctamente.` })
      navigate('/sales')
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Error al crear la venta'
      toast({ title: 'Error', description: msg, variant: 'destructive' })
    } finally {
      setSubmitting(false)
    }
  }

  const hasActiveFilters = filterCategory !== '' || filterTipo !== ''

  return (
    <div className="h-full flex flex-col gap-3">
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          onClick={() => navigate('/sales')}
        >
          <ArrowLeft size={16} />
        </Button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-foreground tracking-tight">Crear Venta</h1>
          <p className="text-xs text-muted-foreground">Seleccioná productos y completá la transacción</p>
        </div>
        <AnimatePresence>
          {cartItemCount > 0 && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            >
              <Badge variant="default" className="h-7 px-2.5 text-xs gap-1 tabular-nums">
                <ShoppingCart size={12} />
                {cartItemCount} {cartItemCount === 1 ? 'item' : 'items'}
                <span className="text-primary-foreground/70 mx-0.5">·</span>
                {formatCurrency(total)}
              </Badge>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0">
        {/* Catálogo */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="flex-1 min-w-0 bg-card rounded-xl border border-border/60 overflow-hidden shadow-sm flex flex-col"
        >
          {/* Search + Filters */}
          <div className="p-3 border-b border-border/60 space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
              <input
                ref={searchRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-border/60 bg-background text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all placeholder:text-muted-foreground/50"
                placeholder="Buscar por nombre o código... (Esc para limpiar)"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <select
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
                className="h-7 px-2 rounded-md border border-border/60 bg-background text-[11px] focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Todas las categorías</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={filterTipo}
                onChange={e => setFilterTipo(e.target.value)}
                className="h-7 px-2 rounded-md border border-border/60 bg-background text-[11px] focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Todos los tipos</option>
                {tipos.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>

              <div className="flex rounded-md border border-border/60 overflow-hidden">
                <button
                  onClick={() => setPriceMode('unitario')}
                  className={`h-7 px-2.5 text-[11px] font-medium transition-colors ${
                    priceMode === 'unitario' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted/50'
                  }`}
                >
                  Unitario
                </button>
                <button
                  onClick={() => setPriceMode('mayorista')}
                  className={`h-7 px-2.5 text-[11px] font-medium transition-colors ${
                    priceMode === 'mayorista' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted/50'
                  }`}
                >
                  Mayorista
                </button>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={() => { setFilterCategory(''); setFilterTipo('') }}
                  className="h-7 px-2 rounded-md text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {loadingProducts ? (
              <div className="flex items-center justify-center py-12 text-muted-foreground">
                <Loader2 size={18} className="animate-spin mr-2" />
                <span className="text-xs">Cargando productos...</span>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center text-muted-foreground py-12">
                <Package className="mx-auto mb-2 opacity-20" size={36} />
                <p className="font-medium text-xs">{query || hasActiveFilters ? 'Sin resultados' : 'No hay productos disponibles'}</p>
                <p className="text-[11px]">{query || hasActiveFilters ? 'Probá con otros filtros' : 'Agregá stock desde el panel de administración'}</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2">
                {filteredProducts.map(product => {
                  const inCart = cart.find(c => c.product.id === product.id)
                  const price = getProductPrice(product, priceMode)
                  const justAdded = lastAddedId === product.id
                  return (
                    <motion.button
                      key={product.id}
                      onClick={() => addToCart(product)}
                      whileTap={{ scale: 0.96 }}
                      animate={justAdded ? { scale: [1, 1.03, 1] } : {}}
                      transition={{ duration: 0.3 }}
                      className={`group flex flex-col text-left p-2 rounded-lg border transition-all ${
                        inCart
                          ? 'border-primary bg-primary/5 shadow-sm'
                          : 'border-border/60 bg-background hover:border-primary/40 hover:shadow-sm'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full rounded-md bg-muted/40 mb-2 flex items-center justify-center overflow-hidden">
                        {product.imagen_url ? (
                          <img src={product.imagen_url} alt={product.nombre} className="w-full h-full object-cover" />
                        ) : (
                          <Package size={20} className="text-muted-foreground/30" />
                        )}
                      </div>
                      <p className="font-semibold text-xs mb-0.5 truncate leading-tight">{product.nombre}</p>
                      <p className="text-[10px] text-muted-foreground mb-1">{product.codigo}</p>
                      <div className="flex items-center gap-1 mb-1.5 flex-wrap">
                        {product.por_encargo && (
                          <span className="text-[8px] px-1 py-px rounded bg-purple-100 text-purple-700 font-semibold uppercase flex items-center gap-0.5">
                            <Truck size={7} />
                            Encargo
                          </span>
                        )}
                        {product.tipo_producto && (
                          <span className="text-[8px] px-1 py-px rounded bg-blue-100 text-blue-700 font-medium uppercase">
                            {product.tipo_producto}
                          </span>
                        )}
                        {product.categoria && (
                          <span className="text-[8px] px-1 py-px rounded bg-muted text-muted-foreground font-medium">
                            {product.categoria}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-center mt-auto">
                        <span className="text-primary font-bold text-xs">{formatCurrency(price)}</span>
                        {product.por_encargo ? (
                          <span className="text-[9px] px-1 py-px rounded font-medium bg-purple-50 text-purple-600 flex items-center gap-0.5">
                            <Info size={7} />
                            Consultar
                          </span>
                        ) : (
                          <span className={`text-[9px] px-1 py-px rounded font-medium ${
                            product.stock_actual <= (product.stock_minimo || 0)
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-muted text-muted-foreground'
                          }`}>
                            {product.stock_actual} u.
                          </span>
                        )}
                      </div>
                      {product.por_encargo && product.encargo_busqueda && (
                        <p className="text-[9px] text-muted-foreground mt-0.5 flex items-center gap-0.5">
                          <Truck size={7} />
                          {ENCARGO_LABELS[product.encargo_busqueda] || product.encargo_busqueda}
                        </p>
                      )}
                      {priceMode === 'mayorista' && product.precio_mayorista && (
                        <p className="text-[9px] text-muted-foreground mt-0.5">
                          Unitario: {formatCurrency(Number(product.precio_venta))}
                        </p>
                      )}
                      <AnimatePresence>
                        {inCart && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-1.5 overflow-hidden"
                          >
                            <div className="text-[9px] text-primary font-semibold text-center bg-primary/10 rounded py-0.5">
                              En carrito ({inCart.qty})
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  )
                })}
              </div>
            )}
          </div>
        </motion.section>

        {/* Carrito */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="w-full lg:w-[320px] lg:shrink-0 flex flex-col bg-card rounded-xl border border-border/60 overflow-hidden shadow-sm lg:h-full lg:max-h-[calc(100vh-100px)]"
        >
          {/* Cliente */}
          <div className="p-3 border-b border-border/60 space-y-2">
            <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
              <User size={12} />
              Cliente
            </h2>

            {selectedClient ? (
              <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/5 border border-primary/20">
                <User size={12} className="text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">{selectedClient.nombre_completo}</p>
                  {selectedClient.dni && <p className="text-[10px] text-muted-foreground">DNI: {selectedClient.dni}</p>}
                </div>
                <button
                  onClick={() => { setSelectedClientId(''); setDniSearch('') }}
                  className="text-[9px] text-muted-foreground hover:text-destructive px-1.5 py-0.5 rounded hover:bg-destructive/10 transition-colors"
                >
                  Quitar
                </button>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={12} />
                  <input
                    type="text"
                    value={dniSearch}
                    onChange={e => { setDniSearch(e.target.value); setSelectedClientId('') }}
                    placeholder="Buscar por DNI o nombre..."
                    className="w-full pl-7 pr-2.5 py-2 rounded-md border border-border/60 bg-background text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all placeholder:text-muted-foreground/50"
                  />
                </div>

                {matchedClients.length > 0 && (
                  <div className="max-h-24 overflow-y-auto rounded-md border border-border/60 divide-y divide-border/40">
                    {matchedClients.map(c => (
                      <button
                        key={c.id}
                        onClick={() => { setSelectedClientId(c.id); setDniSearch('') }}
                        className="w-full text-left px-2.5 py-1.5 hover:bg-muted/50 transition-colors"
                      >
                        <p className="text-xs font-medium">{c.nombre_completo}</p>
                        <p className="text-[10px] text-muted-foreground">DNI: {c.dni || '—'} {c.telefono && `• ${c.telefono}`}</p>
                      </button>
                    ))}
                  </div>
                )}

                {dniSearch.trim() && matchedClients.length === 0 && (
                  <div className="space-y-1.5 pt-0.5">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-medium">Cliente nuevo</p>
                    <input
                      type="text"
                      value={mostradorDni}
                      onChange={e => setMostradorDni(e.target.value)}
                      placeholder="DNI"
                      className="w-full h-7 px-2.5 rounded-md border border-border/60 bg-background text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/40"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={mostradorNombre}
                        onChange={e => setMostradorNombre(e.target.value)}
                        placeholder="Nombre *"
                        className="h-7 px-2.5 rounded-md border border-border/60 bg-background text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/40"
                      />
                      <input
                        type="text"
                        value={mostradorApellido}
                        onChange={e => setMostradorApellido(e.target.value)}
                        placeholder="Apellido *"
                        className="h-7 px-2.5 rounded-md border border-border/60 bg-background text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/40"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Items del carrito */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-[60px]">
            {cart.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <div className="mx-auto mb-2 size-12 rounded-xl bg-muted/30 flex items-center justify-center">
                  <ShoppingCart className="opacity-30" size={20} />
                </div>
                <p className="font-medium text-xs">Carrito vacío</p>
                <p className="text-[10px] mt-0.5">Tocá un producto del catálogo para agregarlo</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] text-muted-foreground font-medium">{cart.length} {cart.length === 1 ? 'producto' : 'productos'}</p>
                  <button
                    onClick={clearCart}
                    className="text-[9px] text-muted-foreground hover:text-destructive transition-colors flex items-center gap-0.5"
                  >
                    <X size={8} />
                    Vaciar
                  </button>
                </div>
                {hasEncargoInCart && (
                  <div className="flex items-start gap-1.5 p-2 rounded-md bg-purple-50 border border-purple-200 text-purple-700">
                    <Info size={12} className="shrink-0 mt-0.5" />
                    <p className="text-[10px] leading-tight">
                      Hay productos <strong>por encargo</strong>. Confirmá disponibilidad con el proveedor.
                    </p>
                  </div>
                )}
                <AnimatePresence initial={false}>
                  {cart.map(({ product, qty, priceUsed }) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-start gap-2 p-1.5 rounded-md hover:bg-muted/30 transition-colors"
                    >
                      <div className="size-8 rounded-md bg-muted/40 flex items-center justify-center shrink-0 overflow-hidden">
                        {product.imagen_url ? (
                          <img src={product.imagen_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Package size={14} className="text-muted-foreground/30" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between mb-0.5">
                          <p className="text-xs font-semibold truncate flex items-center gap-1">
                            {product.nombre}
                            {product.por_encargo && (
                              <span className="text-[7px] px-0.5 py-px rounded bg-purple-100 text-purple-600 font-bold uppercase shrink-0">
                                Encargo
                              </span>
                            )}
                          </p>
                          <p className="text-xs font-semibold tabular-nums">{formatCurrency(priceUsed * qty)}</p>
                        </div>
                        <p className="text-[10px] text-muted-foreground mb-1">{formatCurrency(priceUsed)} c/u</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => changeQty(product.id, -1)}
                              className="size-5 rounded border border-border/60 flex items-center justify-center hover:bg-muted transition-colors"
                            >
                              <Minus size={10} />
                            </button>
                            <span className="text-xs font-semibold w-5 text-center tabular-nums">{qty}</span>
                            <button
                              onClick={() => changeQty(product.id, 1)}
                              disabled={!product.por_encargo && qty >= product.stock_actual}
                              className="size-5 rounded border border-border/60 flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-40"
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                          <button
                            onClick={() => removeItem(product.id)}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </>
            )}
          </div>

          {/* Método de pago + Totales */}
          <div className="p-3 border-t border-border/60 space-y-3">
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Método de pago</p>
              <div className="grid grid-cols-3 gap-1.5">
                {PAYMENT_METHODS.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    onClick={() => setPaymentMethod(value)}
                    className={`flex flex-col items-center gap-0.5 py-2 rounded-lg border text-[10px] font-medium transition-all ${
                      paymentMethod === value
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-border/60 text-muted-foreground hover:border-primary/40'
                    }`}
                  >
                    <Icon size={14} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>IVA ({(ivaRate * 100).toFixed(0)}%)</span>
                <span className="tabular-nums">{formatCurrency(iva)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-foreground pt-1.5 border-t border-border/60">
                <span>Total</span>
                <span className="text-primary tabular-nums">{formatCurrency(total)}</span>
              </div>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={submitting || !canSubmit}
              className="w-full h-10 text-xs font-semibold"
            >
              {submitting ? (
                <Loader2 size={16} className="animate-spin mr-1.5" />
              ) : (
                <ShoppingCart size={16} className="mr-1.5" />
              )}
              {submitting ? 'Procesando...' : 'Completar Venta'}
            </Button>
          </div>
        </motion.section>
      </div>
    </div>
  )
}

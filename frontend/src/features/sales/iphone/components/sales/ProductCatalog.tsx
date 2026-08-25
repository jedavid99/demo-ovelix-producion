import { useState } from 'react'
import { Search, Smartphone, Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatCurrency } from '@/utils/currency'
import type { IPhoneProduct } from '../../types/sales/sales.types'

interface ProductCatalogProps {
  products: IPhoneProduct[]
  searchQuery: string
  onSearchChange: (value: string) => void
  onAddToCart: (phone: IPhoneProduct) => void
  cartLength: number
  onContinue: () => void
  loading?: boolean
}

function getStockInfo(p: IPhoneProduct) {
  if (p.stock === 'out') return { label: 'Sin stock', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400' }
  if (p.stock === 'low') return { label: `${p.quantity} uds`, bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-400' }
  return { label: `${p.quantity} uds`, bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-400' }
}

function ImageCarousel({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0)
  const hasMultiple = images.length > 1

  if (images.length === 0) {
    return (
      <div className="aspect-[4/3] bg-gradient-to-br from-blue-500/5 to-blue-600/10 flex items-center justify-center">
        <Smartphone size={32} className="text-blue-500/30" />
      </div>
    )
  }

  return (
    <div className="aspect-[4/3] relative bg-muted overflow-hidden group">
      <img
        src={images[current]}
        alt={name}
        loading="lazy"
        className="w-full h-full object-cover transition-opacity"
      />
      {hasMultiple && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); setCurrent(c => c > 0 ? c - 1 : images.length - 1) }}
            className="absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronLeft size={14} className="text-white" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setCurrent(c => c < images.length - 1 ? c + 1 : 0) }}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronRight size={14} className="text-white" />
          </button>
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex gap-1">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); setCurrent(i) }}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${i === current ? 'bg-white' : 'bg-white/40'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export const ProductCatalog = ({ products, searchQuery, onSearchChange, onAddToCart, cartLength, onContinue, loading }: ProductCatalogProps) => (
  <div className="flex-1 min-h-0 flex flex-col gap-3">
    <div className="relative max-w-sm">
      <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
      <input
        type="text"
        placeholder="Buscar iPhone..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full h-8 pl-8 pr-3 text-xs rounded-lg border border-border/60 bg-muted/40 focus:outline-none focus:ring-1 focus:ring-primary/30"
      />
    </div>

    <div className="flex-1 min-h-0 overflow-auto">
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-lg" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Smartphone size={36} className="text-muted-foreground/30 mb-2" />
          <p className="text-sm font-medium text-foreground">No hay iPhones disponibles</p>
          <p className="text-xs text-muted-foreground">Agrega productos desde /stock/iphone-add</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
          {products.map(phone => {
            const stock = getStockInfo(phone)
            const isOut = phone.stock === 'out'
            return (
              <div key={phone.id} className={`group relative bg-card rounded-lg border border-border/60 overflow-hidden transition-all hover:shadow-md ${isOut ? 'opacity-50' : 'hover:border-primary/30'}`}>
                <ImageCarousel images={phone.images} name={phone.name} />
                <div className="p-2.5 space-y-1.5">
                  <div>
                    <p className="text-xs font-semibold text-foreground truncate">{phone.model}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{phone.storage} · {phone.color}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-foreground">{formatCurrency(phone.price)}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${stock.bg} ${stock.text}`}>
                      {stock.label}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant={isOut ? 'outline' : 'default'}
                    className="w-full h-7 text-[10px]"
                    disabled={isOut}
                    onClick={() => onAddToCart(phone)}
                  >
                    {isOut ? 'Sin stock' : <><Plus size={10} className="mr-0.5" /> Agregar</>}
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>

    <div className="flex justify-end pt-1">
      <Button onClick={onContinue} disabled={cartLength === 0} size="sm" className="h-8 text-xs">
        Ver carrito ({cartLength})
      </Button>
    </div>
  </div>
)

import { Smartphone, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/shared/components/ui/button'

export function InventoryHeader() {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/10 to-blue-600/5 flex items-center justify-center">
          <Smartphone size={16} className="text-blue-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">Stock iPhone</h1>
          <p className="text-xs text-muted-foreground">Inventario de dispositivos Apple iPhone</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Link to="/stock/iphone-add">
          <Button size="sm" className="gap-1.5 h-7 text-xs">
            <Plus size={14} />
            Agregar iPhone
          </Button>
        </Link>
      </div>
    </div>
  )
}

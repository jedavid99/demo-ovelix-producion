import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { useClientMutations } from '@/hooks/useClients'
import { toast } from '@/shared/components/ui/use-toast'
import { User, Phone, Hash, MapPin, Building2, FileText } from 'lucide-react'

interface EditClientModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: any
  onSuccess: () => void
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join('') || '?'
}

export default function EditClientModal({ open, onOpenChange, client, onSuccess }: EditClientModalProps) {
  const { updateClient, loading } = useClientMutations()
  const [form, setForm] = useState({ nombre_completo: '', telefono: '', dni: '', direccion: '', ciudad: '', provincia: '', notas: '' })

  useEffect(() => {
    if (client) {
      setForm({
        nombre_completo: client.nombre_completo || '',
        telefono: client.telefono || '',
        dni: client.dni || '',
        direccion: client.direccion || '',
        ciudad: client.ciudad || '',
        provincia: client.provincia || '',
        notas: client.notas || ''
      })
    }
  }, [client])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!client?.id) return
    try {
      const result = await updateClient(client.id, form)
      if (result) {
        toast({ title: 'Cliente actualizado' })
        onSuccess()
        onOpenChange(false)
      }
    } catch {
      toast({ title: 'No se pudo actualizar', variant: 'destructive' })
    }
  }

  const previewInitials = initials(form.nombre_completo || client?.nombre_completo || '')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden p-0 gap-0 flex flex-col">
        <div className="h-1 w-full bg-gradient-to-r from-primary to-violet-500 shrink-0" />
        <DialogHeader className="px-6 pt-4 pr-10">
          <DialogTitle className="flex items-center gap-2.5 text-[15px] font-bold tracking-tight">
            <span className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center"><User className="h-3.5 w-3.5 text-primary" /></span>
            Editar cliente
          </DialogTitle>
          <p className="text-xs text-muted-foreground">Actualizá la ficha — los cambios se reflejan en reparaciones y ventas</p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="px-6 py-4 grid lg:grid-cols-[1.6fr_0.9fr] gap-6">
            <div className="space-y-5">
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <span className="h-6 w-6 rounded-md bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">01</span>
                  <h3 className="text-sm font-semibold flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-primary" /> Identidad</h3>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="ec-nombre" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nombre completo *</Label>
                    <Input id="ec-nombre" name="nombre_completo" value={form.nombre_completo} onChange={handleChange} placeholder="Juan Pérez" className="h-9" required />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="ec-dni" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1"><Hash className="h-3 w-3" /> DNI</Label>
                      <Input id="ec-dni" name="dni" value={form.dni} onChange={handleChange} placeholder="12345678" className="h-9" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ec-telefono" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> Teléfono *</Label>
                      <Input id="ec-telefono" name="telefono" value={form.telefono} onChange={handleChange} placeholder="11 1234 5678" className="h-9 font-mono" required />
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-2 mb-3">
                  <span className="h-6 w-6 rounded-md bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">02</span>
                  <h3 className="text-sm font-semibold flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-primary" /> Domicilio</h3>
                  <span className="text-xs text-muted-foreground">· opcional</span>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="ec-direccion" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Dirección</Label>
                    <Input id="ec-direccion" name="direccion" value={form.direccion} onChange={handleChange} placeholder="Calle Principal 123" className="h-9" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="ec-ciudad" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1"><Building2 className="h-3 w-3" /> Ciudad</Label>
                      <Input id="ec-ciudad" name="ciudad" value={form.ciudad} onChange={handleChange} placeholder="Buenos Aires" className="h-9" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ec-provincia" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Provincia</Label>
                      <Input id="ec-provincia" name="provincia" value={form.provincia} onChange={handleChange} placeholder="Buenos Aires" className="h-9" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ec-notas" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1"><FileText className="h-3 w-3" /> Notas</Label>
                    <textarea id="ec-notas" name="notas" value={form.notas} onChange={handleChange} placeholder="Notas sobre el cliente..." rows={3} className="flex min-h-[80px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                  </div>
                </div>
              </section>
            </div>

            {/* Live preview — signature */}
            <div className="hidden lg:block">
              <div className="sticky top-4 rounded-xl border-2 border-dashed bg-muted/20 p-4">
                <p className="text-[11px] font-semibold tracking-widest uppercase text-muted-foreground mb-3">Vista previa · Ficha</p>
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">{previewInitials}</div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-none truncate">{form.nombre_completo || 'Nombre completo'}</p>
                      <p className="text-xs text-muted-foreground truncate">{form.telefono || 'Teléfono'} {form.dni ? `· DNI ${form.dni}` : ''}</p>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1 text-xs">
                    <div className="flex justify-between"><span className="text-muted-foreground">Dirección</span><span className="font-medium truncate max-w-[150px] text-right">{form.direccion || '—'}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Ciudad</span><span className="font-medium">{[form.ciudad, form.provincia].filter(Boolean).join(', ') || '—'}</span></div>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground mt-3">Así se verá en el listado y en la impresión</p>
              </div>
            </div>
          </div>

          <div className="px-6 py-3 border-t bg-muted/20 flex justify-end gap-2 sticky bottom-0">
            <Button type="button" variant="outline" size="sm" className="h-8" onClick={() => onOpenChange(false)} disabled={loading}>Cancelar</Button>
            <Button type="submit" size="sm" className="h-8 min-w-[130px]" disabled={loading}>{loading ? 'Guardando…' : 'Guardar cambios'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

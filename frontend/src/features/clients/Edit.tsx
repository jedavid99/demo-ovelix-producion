import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { User, MapPin, Phone, Hash, ArrowLeft, Building2, FileText, Check, AlertCircle } from 'lucide-react'
import { useClientMutations } from '@/hooks/useClients'
import { clientService } from '@/services/clientService'
import { logger } from '@/utils/logger'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { clientCreateSchema, ClientCreateFormData } from '@/validations/client.validation'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/services/api'
import { Button } from '@/shared/components/ui/button'
import { Switch } from '@/shared/components/ui/switch'
import { LoadingState } from '@/shared/components/async/LoadingState'

export default function ClientEdit() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { updateClient, loading: mutationLoading, error } = useClientMutations()
  const { user } = useAuth()
  const [includeAddress, setIncludeAddress] = useState(false)
  const [companies, setCompanies] = useState<any[]>([])
  const [loadingCompanies, setLoadingCompanies] = useState(false)
  const [loadingClient, setLoadingClient] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClientCreateFormData>({
    resolver: zodResolver(clientCreateSchema),
    defaultValues: { nombre_completo: '', telefono: '', dni: '', direccion: '', notas: '', empresa_id: '' },
  })

  const nombre = watch('nombre_completo')
  const telefono = watch('telefono')
  const dni = watch('dni')

  useEffect(() => {
    if (!id) return
    setLoadingClient(true)
    clientService.getById(id)
      .then((res: any) => {
        const data = res?.data?.data || res?.data || res
        if (!data) throw new Error('Cliente no encontrado')
        reset({
          nombre_completo: data.nombre_completo || '',
          telefono: data.telefono || '',
          dni: data.dni || '',
          direccion: data.direccion || '',
          notas: data.notas || '',
          empresa_id: data.empresa_id || '',
        })
        if (data.direccion || data.notas) setIncludeAddress(true)
      })
      .catch((err: any) => {
        logger.error('Error loading client:', err)
        setLoadError('No se pudo cargar el cliente')
      })
      .finally(() => setLoadingClient(false))
  }, [id, reset])

  useEffect(() => {
    if (user?.rol === 'DESARROLLADOR' && !user?.empresa_id) fetchCompanies()
    else if (user?.empresa_id) setValue('empresa_id', user.empresa_id)
  }, [user, setValue])

  const fetchCompanies = async () => {
    setLoadingCompanies(true)
    try {
      const res = await api.get('/companies')
      setCompanies(res.data.data || res.data || [])
    } catch (e) { logger.error('Error fetching companies:', e) }
    finally { setLoadingCompanies(false) }
  }

  const onSubmit = async (data: ClientCreateFormData) => {
    if (!id) return
    const submitData = { ...data, direccion: includeAddress ? data.direccion : undefined, notas: includeAddress ? data.notas : undefined }
    const result = await updateClient(id, submitData)
    if (result) navigate('/clients')
    else logger.error('ClientEdit - Error al actualizar cliente:', error)
  }

  const initials = (nombre || 'NP').trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join('') || 'NP'

  if (loadingClient) {
    return (
      <div className="max-w-[1120px] mx-auto">
        <div className="flex items-center gap-3 mb-4">
          <Link to="/clients" className="h-8 w-8 rounded-lg border bg-card flex items-center justify-center hover:bg-muted transition-colors" aria-label="Volver a clientes">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">Clientes · Edición</p>
            <h1 className="text-xl font-bold tracking-tight leading-none">Cargando…</h1>
          </div>
        </div>
        <LoadingState />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="max-w-[1120px] mx-auto">
        <div className="flex items-center gap-3 mb-4">
          <Link to="/clients" className="h-8 w-8 rounded-lg border bg-card flex items-center justify-center hover:bg-muted transition-colors" aria-label="Volver a clientes">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">Clientes · Edición</p>
            <h1 className="text-xl font-bold tracking-tight leading-none">Error</h1>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-6 text-center">
          <AlertCircle className="h-10 w-10 text-destructive mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">{loadError}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => navigate('/clients')}>Volver a clientes</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-[1120px] mx-auto">
      {/* Header: thesis */}
      <div className="flex items-center gap-3 mb-4">
        <Link to="/clients" className="h-8 w-8 rounded-lg border bg-card flex items-center justify-center hover:bg-muted transition-colors" aria-label="Volver a clientes">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">Clientes · Edición</p>
          <h1 className="text-xl font-bold tracking-tight leading-none">Editar cliente</h1>
          <p className="text-sm text-muted-foreground">Actualizá la ficha — los cambios se reflejan en reparaciones y ventas</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.65fr_0.9fr] gap-5 items-start">
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border bg-card shadow-sm overflow-hidden">
          <div className="h-1 w-full " />

          <div className="p-5 space-y-6">
            {/* Empresa (solo desarrollador) */}
            {user?.rol === 'DESARROLLADOR' && !user?.empresa_id && (
              <div className="rounded-lg border bg-muted/20 p-3">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5 mb-2"><Building2 className="h-3.5 w-3.5" /> Empresa *</label>
                {loadingCompanies ? (
                  <div className="h-10 rounded-lg border bg-muted animate-pulse" />
                ) : (
                  <select {...register('empresa_id')} className={`h-10 w-full px-3 rounded-lg border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${errors.empresa_id ? 'border-destructive' : ''}`}>
                    <option value="">Seleccionar empresa</option>
                    {companies.map((c: any) => <option key={c.id} value={c.id}>{c.razon_social}</option>)}
                  </select>
                )}
                {errors.empresa_id && <p className="text-xs text-destructive mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.empresa_id.message}</p>}
              </div>
            )}

            {/* 01 Identidad */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <span className="h-6 w-6 rounded-md bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">01</span>
                <h3 className="text-sm font-semibold flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-primary" /> Identidad</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label htmlFor="nombre-completo" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nombre completo *</label>
                  <input id="nombre-completo" {...register('nombre_completo')} placeholder="Ej. Juan Pérez" className={`mt-1 h-10 w-full px-3 rounded-lg border bg-background text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${errors.nombre_completo ? 'border-destructive' : ''}`} />
                  {errors.nombre_completo ? <p className="text-xs text-destructive mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.nombre_completo.message}</p> : <p className="text-[11px] text-muted-foreground mt-1">Como figura en DNI — se muestra en la ficha</p>}
                </div>
                <div>
                  <label htmlFor="dni" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1"><Hash className="h-3 w-3" /> DNI</label>
                  <input id="dni" {...register('dni')} placeholder="12.345.678" inputMode="numeric" className={`mt-1 h-10 w-full px-3 rounded-lg border bg-background text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${errors.dni ? 'border-destructive' : ''}`} />
                  {errors.dni && <p className="text-xs text-destructive mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.dni.message}</p>}
                </div>
              </div>
            </section>

            {/* 02 Contacto */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <span className="h-6 w-6 rounded-md bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">02</span>
                <h3 className="text-sm font-semibold flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-primary" /> Contacto</h3>
                <span className="text-[11px] text-muted-foreground">· se usa para avisar por WhatsApp</span>
              </div>
              <div>
                <label htmlFor="telefono" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Teléfono *</label>
                <div className="mt-1 flex gap-2">
                  <span className="h-10 px-3 rounded-lg border bg-muted flex items-center text-sm font-medium shrink-0">+54</span>
                  <div className="relative flex-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input id="telefono" {...register('telefono')} placeholder="11 1234 5678" inputMode="tel" className={`h-10 w-full pl-9 pr-3 rounded-lg border bg-background text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${errors.telefono ? 'border-destructive' : ''}`} />
                  </div>
                </div>
                {errors.telefono ? <p className="text-xs text-destructive mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.telefono.message}</p> : <p className="text-[11px] text-muted-foreground mt-1">Con código de área, sin 0 ni 15</p>}
              </div>
            </section>

            {/* 03 Domicilio opcional */}
            <section className="rounded-xl border bg-muted/20 p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  <p className="text-sm font-semibold">Domicilio y notas</p>
                  <span className="text-xs text-muted-foreground">· opcional</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{includeAddress ? 'Incluido' : 'Omitido'}</span>
                  <Switch checked={includeAddress} onCheckedChange={setIncludeAddress} aria-label="Incluir dirección" />
                </div>
              </div>
              {includeAddress && (
                <div className="mt-3 space-y-3">
                  <div>
                    <label htmlFor="direccion" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Calle / Dirección</label>
                    <input id="direccion" {...register('direccion')} placeholder="Av. Corrientes 1234, CABA" className={`mt-1 h-10 w-full px-3 rounded-lg border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${errors.direccion ? 'border-destructive' : ''}`} />
                    {errors.direccion && <p className="text-xs text-destructive mt-1">{errors.direccion.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="notas" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1"><FileText className="h-3 w-3" /> Notas</label>
                    <textarea id="notas" {...register('notas')} rows={3} placeholder="Ej. Horario preferido, referencia..." className={`mt-1 w-full px-3 py-2 rounded-lg border bg-background text-sm resize-none focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${errors.notas ? 'border-destructive' : ''}`} />
                    {errors.notas && <p className="text-xs text-destructive mt-1">{errors.notas.message}</p>}
                  </div>
                </div>
              )}
            </section>

            {error && (
              <div className="rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm px-3 py-2 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}
          </div>

          <div className="px-5 py-3 border-t bg-muted/20 flex items-center justify-end gap-2">
            <Button type="button" variant="outline" size="sm" className="h-9" onClick={() => navigate('/clients')}>Cancelar</Button>
            <Button type="submit" size="sm" className="h-9 min-w-[140px]" disabled={isSubmitting || mutationLoading}>
              {isSubmitting ? 'Guardando…' : <><Check className="h-4 w-4 mr-1" /> Guardar cambios</>}
            </Button>
          </div>
        </form>

        {/* Live ficha — signature */}
        <div className="hidden lg:block sticky top-6">
          <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
            <div className="h-1 w-full " />
            <div className="p-4">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">Vista previa · Ficha</p>
              <div className="mt-3 rounded-xl border-2 border-dashed bg-muted/20 p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">{initials}</div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-none truncate">{nombre || 'Nombre completo'}</p>
                    <p className="text-xs text-muted-foreground truncate">{dni ? `DNI ${dni}` : 'DNI —'}</p>
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-xs">
                  <div className="flex justify-between"><span className="text-muted-foreground">Tel</span><span className="font-medium font-mono">{telefono || '—'}</span></div>
                  {includeAddress && <div className="flex justify-between gap-2"><span className="text-muted-foreground shrink-0">Dir</span><span className="font-medium text-right truncate">{watch('direccion') || '—'}</span></div>}
                </div>
                <div className="mt-3 h-px bg-border" />
                <p className="text-[11px] text-muted-foreground mt-2">Así se ve en el listado y en la orden de servicio</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

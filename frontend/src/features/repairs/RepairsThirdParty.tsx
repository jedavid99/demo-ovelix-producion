import React, { useState, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User, Hash, Eye, Edit, ChevronDown, ChevronRight,
  Building, Plus, X, Save, PlusCircle, Trash2, Power, PowerOff, Pencil,
  CheckCircle, AlertCircle, FileText, DollarSign, Download, Printer,
  Smartphone, Wrench, Calendar
} from 'lucide-react'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Card, CardContent } from '@/shared/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/shared/components/ui/dialog'
import { providersApi, Provider } from '@/services/providersService'
import { tallerRepairsApi, TallerRepair } from '@/services/tallerRepairsService'
import { useToast } from '@/shared/components/ui/use-toast'
import { generateTallerRepairPDF, generateMultiTallerRepairPDF } from './hooks/useRepairPDF/tallerRepairPDF'
import { generateTallerThermalLabelPDF } from './hooks/useRepairPDF/tallerThermalLabelPDF'
import { useListCache } from '@/shared/hooks/useListCache'
import { talleresCacheKey, talleresData } from '@/shared/lib/dataCaches'
import { getEstadoConfig } from '@/config/estadosReparacion.config'
import { getPriorityBadge } from './constants/repairs.constants'

// ============================================================
// 1. TIPOS
// ============================================================
type EstadoReparacion =
  | 'INGRESADO' | 'EN_COLA_DIAGNOSTICO' | 'EN_DIAGNOSTICO'
  | 'PRESUPUESTADO_ESPERANDO_OK' | 'PRESUPUESTO_RECHAZADO'
  | 'RESPALDO_DE_DATOS' | 'EN_REPARACION'
  | 'ESPERANDO_REPUESTO_LOCAL' | 'ESPERANDO_REPUESTO_IMPORTACION'
  | 'EN_PRUEBAS_CONTROL_CALIDAD' | 'REPARADO_PENDIENTE_PAGO'
  | 'LISTO_PARA_RETIRAR' | 'ENTREGADO_AL_CLIENTE'
  | 'IRREPARABLE_PARA_RETIRAR' | 'IRREPARABLE_ENTREGADO'
  | 'EN_GARANTIA_REINGRESO' | 'GARANTIA_DIAGNOSTICO'
  | 'GARANTIA_PRESUPUESTO' | 'GARANTIA_REPARACION'
  | 'GARANTIA_ESPERA_REPUESTO' | 'GARANTIA_PRUEBAS'
  | 'GARANTIA_PENDIENTE_PAGO' | 'GARANTIA_LISTO_PARA_RETIRAR'
  | 'GARANTIA_ENTREGADO' | 'GARANTIA_IRREPARABLE'
  | 'ABANDONADO_POR_CLIENTE' | 'CANCELADO_POR_CLIENTE'

const ESTADO_REPARACION_OPTIONS: { value: EstadoReparacion; label: string }[] = [
  { value: 'INGRESADO', label: 'Ingresado' },
  { value: 'EN_COLA_DIAGNOSTICO', label: 'En cola diagnóstico' },
  { value: 'EN_DIAGNOSTICO', label: 'En diagnóstico' },
  { value: 'PRESUPUESTADO_ESPERANDO_OK', label: 'Presupuestado esperando OK' },
  { value: 'PRESUPUESTO_RECHAZADO', label: 'Presupuesto rechazado' },
  { value: 'RESPALDO_DE_DATOS', label: 'Respaldo de datos' },
  { value: 'EN_REPARACION', label: 'En reparación' },
  { value: 'ESPERANDO_REPUESTO_LOCAL', label: 'Esperando repuesto local' },
  { value: 'ESPERANDO_REPUESTO_IMPORTACION', label: 'Esperando repuesto importación' },
  { value: 'EN_PRUEBAS_CONTROL_CALIDAD', label: 'En pruebas / control calidad' },
  { value: 'REPARADO_PENDIENTE_PAGO', label: 'Reparado pendiente pago' },
  { value: 'LISTO_PARA_RETIRAR', label: 'Listo para retirar' },
  { value: 'ENTREGADO_AL_CLIENTE', label: 'Entregado al cliente' },
  { value: 'IRREPARABLE_PARA_RETIRAR', label: 'Irreparable para retirar' },
  { value: 'IRREPARABLE_ENTREGADO', label: 'Irreparable entregado' },
  { value: 'ABANDONADO_POR_CLIENTE', label: 'Abandonado por cliente' },
  { value: 'CANCELADO_POR_CLIENTE', label: 'Cancelado por cliente' },
]

const ESTADO_REPARACION_CREACION: { value: EstadoReparacion; label: string }[] = [
  { value: 'INGRESADO', label: 'Ingresado' },
  { value: 'EN_DIAGNOSTICO', label: 'En diagnóstico' },
]

// Usamos el tipo del API
type Repair = TallerRepair

type Taller = Pick<Provider, 'id' | 'nombre' | 'contacto' | 'telefono' | 'dni' | 'activo'>

// ============================================================
// 2. COMPONENTE PRINCIPAL
// ============================================================
export default function RepairsThirdParty() {
  const navigate = useNavigate()
  const { data: rawProviders, loading, error, refresh: refreshTalleres } = useListCache<Provider[]>(
    talleresCacheKey(),
    () => talleresData(),
  )

  const talleres = useMemo<Taller[]>(() => {
    return (rawProviders ?? []).map(p => ({
      id: p.id,
      nombre: p.nombre,
      contacto: p.contacto || '',
      telefono: p.telefono || '',
      dni: p.dni || '',
      activo: p.activo,
    }))
  }, [rawProviders])

  const [repairsByTaller, setRepairsByTaller] = useState<Record<string, TallerRepair[]>>({})
  const [selectedTallerId, setSelectedTallerId] = useState<string | null>(null)

  // Estados para modales de taller (solo estos usan modal)
  const [showTallerModal, setShowTallerModal] = useState(false)
  const [showEditTallerModal, setShowEditTallerModal] = useState(false)
  const [editTallerData, setEditTallerData] = useState<Taller | null>(null)
  const [newTaller, setNewTaller] = useState({ nombre: '', contacto: '', telefono: '', dni_cuit_cuil: '' })

  // Estados para formularios inline de reparaciones
  const [showRepairForm, setShowRepairForm] = useState<string | null>(null) // tallerId o null
  const [newRepairs, setNewRepairs] = useState<Omit<Repair, 'id' | 'created_at' | 'updated_at' | 'taller' | 'empresa_id'>[]>([
    { taller_id: '', estado: 'INGRESADO', prioridad: 'BAJA', pagado: false, dispositivo: '', numero_reparacion: '', problema_reportado: '', fecha_ingreso: new Date().toISOString().split('T')[0], cliente_telefono: '', cliente_dni: '', precio: 0, descuento: 0, tiene_garantia: false, garantia_meses: 0 }
  ])

  // Estados para edición inline de reparación
  const [editingRepairId, setEditingRepairId] = useState<string | null>(null)
  const [editRepairData, setEditRepairData] = useState<TallerRepair | null>(null)

  // Estados para selección y PDF
  const [selectedRepairIds, setSelectedRepairIds] = useState<Set<string>>(new Set())
  const [generatingPdfId, setGeneratingPdfId] = useState<string | null>(null)
  const [generatingBatchPdf, setGeneratingBatchPdf] = useState(false)

  const { toast } = useToast()

  // --- MANEJADORES PARA TALLERES ---
  const handleAddTaller = async () => {
    if (!newTaller.nombre.trim()) return
    try {
      const created = await providersApi.create({
        nombre: newTaller.nombre,
        contacto: newTaller.contacto || undefined,
        telefono: newTaller.telefono || undefined,
        dni: newTaller.dni_cuit_cuil || undefined,
        cuit: newTaller.dni_cuit_cuil || undefined,
        tipo_mercancia: 'taller',
      })
      await refreshTalleres()
      setNewTaller({ nombre: '', contacto: '', telefono: '', dni_cuit_cuil: '' })
      setShowTallerModal(false)
      toast({ title: 'Éxito', description: 'Taller creado correctamente' })
    } catch (error: any) {
      toast({ title: 'Error', description: error?.response?.data?.message || 'Error al crear el taller', variant: 'destructive' })
    }
  }

  const handleEditTaller = (taller: Taller) => {
    setEditTallerData(taller)
    setShowEditTallerModal(true)
  }

  const handleSaveEditTaller = async () => {
    if (!editTallerData) return
    try {
      await providersApi.update(editTallerData.id, {
        nombre: editTallerData.nombre,
        contacto: editTallerData.contacto,
        telefono: editTallerData.telefono,
        dni: editTallerData.dni || undefined,
        cuit: editTallerData.dni || undefined,
        activo: editTallerData.activo,
      })
      await refreshTalleres()
      setShowEditTallerModal(false)
      setEditTallerData(null)
      toast({ title: 'Éxito', description: 'Taller actualizado correctamente' })
    } catch (error: any) {
      toast({ title: 'Error', description: error?.response?.data?.message || 'Error al actualizar el taller', variant: 'destructive' })
    }
  }

  const handleDeleteTaller = async (id: string) => {
    if (!confirm('¿Eliminar este taller y todas sus reparaciones?')) return
    try {
      await providersApi.delete(id)
      await refreshTalleres()
      const newRepairs = { ...repairsByTaller }
      delete newRepairs[id]
      setRepairsByTaller(newRepairs)
      if (selectedTallerId === id) setSelectedTallerId(null)
      toast({ title: 'Éxito', description: 'Taller eliminado correctamente' })
    } catch (error: any) {
      toast({ title: 'Error', description: error?.response?.data?.message || 'Error al eliminar el taller', variant: 'destructive' })
    }
  }

  const handleToggleTallerActivo = async (id: string) => {
    const taller = talleres.find(t => t.id === id)
    if (!taller) return
    try {
      await providersApi.update(id, { activo: !taller.activo })
      await refreshTalleres()
      toast({ title: 'Éxito', description: taller.activo ? 'Taller desactivado' : 'Taller activado' })
    } catch (error: any) {
      toast({ title: 'Error', description: error?.response?.data?.message || 'Error al cambiar estado', variant: 'destructive' })
    }
  }

  // --- MANEJADORES PARA REPARACIONES (formulario inline) ---
  const handleOpenRepairForm = (tallerId: string) => {
    setShowRepairForm(prev => (prev === tallerId ? null : tallerId))
    setNewRepairs([{ taller_id: tallerId, estado: 'INGRESADO', prioridad: 'BAJA', pagado: false, dispositivo: '', problema_reportado: '', fecha_ingreso: new Date().toISOString().split('T')[0], cliente_telefono: '', cliente_dni: '', precio: 0, descuento: 0, tiene_garantia: false, garantia_meses: 0 }])
    setEditingRepairId(null)
    setEditRepairData(null)
  }

  const handleAddRepairField = () => {
    setNewRepairs([...newRepairs, { taller_id: showRepairForm || '', estado: 'INGRESADO', prioridad: 'BAJA', pagado: false, dispositivo: '', numero_reparacion: '', problema_reportado: '', fecha_ingreso: new Date().toISOString().split('T')[0], cliente_telefono: '', cliente_dni: '', precio: 0, descuento: 0, tiene_garantia: false, garantia_meses: 0 }])
  }

  const handleRepairChange = (index: number, field: string, value: any) => {
    const updated = [...newRepairs]
    updated[index] = { ...updated[index], [field]: value }
    setNewRepairs(updated)
  }

  const handleRemoveRepairField = (index: number) => {
    if (newRepairs.length === 1) return
    const updated = newRepairs.filter((_, i) => i !== index)
    setNewRepairs(updated)
  }

  const handleSaveRepairs = async (tallerId: string) => {
    const validRepairs = newRepairs.filter(r => r.dispositivo?.trim())
    if (validRepairs.length === 0) return

    try {
      const createdRepairs = await Promise.all(
        validRepairs.map(r => tallerRepairsApi.create({
          taller_id: tallerId,
          dispositivo: r.dispositivo,
          problema_reportado: r.problema_reportado || '',
          estado: r.estado,
          prioridad: r.prioridad,
          pagado: r.pagado ?? false,
          precio: r.precio ?? 0,
          descuento: r.descuento ?? 0,
          tiene_garantia: r.tiene_garantia ?? false,
          garantia_meses: r.garantia_meses,
          fecha_ingreso: r.fecha_ingreso,
          cliente_telefono: r.cliente_telefono,
          cliente_dni: r.cliente_dni,
        }))
      )

      setRepairsByTaller(prev => ({
        ...prev,
        [tallerId]: [...(prev[tallerId] || []), ...createdRepairs]
      }))

      setShowRepairForm(null)
    setNewRepairs([{ taller_id: tallerId, estado: 'INGRESADO', prioridad: 'BAJA', pagado: false, dispositivo: '', numero_reparacion: '', problema_reportado: '', fecha_ingreso: new Date().toISOString().split('T')[0], cliente_telefono: '', cliente_dni: '', precio: 0, descuento: 0, tiene_garantia: false, garantia_meses: 0 }])

      toast({ title: 'Éxito', description: `${createdRepairs.length} reparación(es) guardada(s)` })
    } catch (error: any) {
      toast({ title: 'Error', description: error?.response?.data?.message || 'Error al guardar reparaciones', variant: 'destructive' })
    }
  }

  // --- MANEJADORES PARA EDICIÓN INLINE DE REPARACIÓN ---
  const handleStartEditRepair = (repair: any) => {
    setEditingRepairId(repair.id)
    setEditRepairData({ ...repair } as TallerRepair)
    setShowRepairForm(null)
  }

  const handleCancelEditRepair = () => {
    setEditingRepairId(null)
    setEditRepairData(null)
  }

  const handleSaveEditRepair = async () => {
    if (!editRepairData) return
    try {
      await tallerRepairsApi.update(editRepairData.id, {
        dispositivo: editRepairData.dispositivo,
        problema_reportado: editRepairData.problema_reportado,
        estado: editRepairData.estado,
        prioridad: editRepairData.prioridad,
        pagado: editRepairData.pagado,
        precio: Number(editRepairData.precio) || 0,
        descuento: Number(editRepairData.descuento) || 0,
        tiene_garantia: editRepairData.tiene_garantia,
        garantia_meses: Number(editRepairData.garantia_meses) || 0,
      })

      // Actualizar el estado local
      for (const [tallerId, repairs] of Object.entries(repairsByTaller)) {
        const index = repairs.findIndex(r => r.id === editRepairData.id)
        if (index !== -1) {
          const updatedRepairs = [...repairs]
          updatedRepairs[index] = editRepairData
          setRepairsByTaller(prev => ({ ...prev, [tallerId]: updatedRepairs }))
          break
        }
      }
      setEditingRepairId(null)
      setEditRepairData(null)
      toast({ title: 'Éxito', description: 'Reparación actualizada' })
    } catch (error: any) {
      toast({ title: 'Error', description: error?.response?.data?.message || 'Error al actualizar', variant: 'destructive' })
    }
  }

  const handleDeleteRepair = async (tallerId: string, repairId: string) => {
    if (!confirm('¿Eliminar esta reparación?')) return
    try {
      await tallerRepairsApi.delete(repairId)
      setRepairsByTaller(prev => ({
        ...prev,
        [tallerId]: prev[tallerId].filter(r => r.id !== repairId)
      }))
      toast({ title: 'Éxito', description: 'Reparación eliminada' })
    } catch (error: any) {
      toast({ title: 'Error', description: error?.response?.data?.message || 'Error al eliminar', variant: 'destructive' })
    }
  }

  const handleTogglePago = async (tallerId: string, repairId: string) => {
    try {
      const updated = await tallerRepairsApi.togglePago(repairId)
      setRepairsByTaller(prev => ({
        ...prev,
        [tallerId]: prev[tallerId].map(r => r.id === repairId ? updated : r)
      }))
    } catch (error: any) {
      toast({ title: 'Error', description: error?.response?.data?.message || 'Error al cambiar pago', variant: 'destructive' })
    }
  }

  // --- MANEJADORES PARA SELECCIÓN Y PDF ---
  const toggleRepairSelection = useCallback((repairId: string) => {
    setSelectedRepairIds(prev => {
      const next = new Set(prev)
      if (next.has(repairId)) next.delete(repairId)
      else next.add(repairId)
      return next
    })
  }, [])

  const toggleAllRepairsInTaller = useCallback((tallerId: string) => {
    const repairs = repairsByTaller[tallerId] || []
    setSelectedRepairIds(prev => {
      const allSelected = repairs.every(r => prev.has(r.id))
      const next = new Set(prev)
      if (allSelected) {
        repairs.forEach(r => next.delete(r.id))
      } else {
        repairs.forEach(r => next.add(r.id))
      }
      return next
    })
  }, [repairsByTaller])

  const getAllRepairsFlat = useCallback((): Repair[] => {
    return Object.values(repairsByTaller).flat()
  }, [repairsByTaller])

  const handleDownloadSinglePDF = async (repair: Repair) => {
    setGeneratingPdfId(repair.id)
    try {
      const pdf = await generateTallerRepairPDF(repair)
      const orderNumber = repair.numero_reparacion || repair.id.slice(0, 8)
      pdf.save(`taller-${String(orderNumber).replace(/[^a-zA-Z0-9-]/g, '')}.pdf`)
      toast({ title: 'PDF generado', description: `Orden ${orderNumber} descargada correctamente` })
    } catch (error) {
      console.error('Error al generar PDF:', error)
      toast({ title: 'Error', description: 'No se pudo generar el PDF', variant: 'destructive' })
    } finally {
      setGeneratingPdfId(null)
    }
  }

  const handleDownloadBatchPDF = async () => {
    const allRepairs = getAllRepairsFlat()
    const selected = allRepairs.filter(r => selectedRepairIds.has(r.id))
    if (selected.length === 0) return

    setGeneratingBatchPdf(true)
    try {
      const pdf = selected.length === 1
        ? await generateTallerRepairPDF(selected[0])
        : await generateMultiTallerRepairPDF(selected)
      pdf.save(`talleres-${selected.length}-reparaciones.pdf`)
      toast({ title: 'PDF generado', description: `${selected.length} reparación(es) descargada(s) correctamente` })
      setSelectedRepairIds(new Set())
    } catch (error) {
      console.error('Error al generar PDF batch:', error)
      toast({ title: 'Error', description: 'No se pudo generar el PDF', variant: 'destructive' })
    } finally {
      setGeneratingBatchPdf(false)
    }
  }

  const [generatingThermalId, setGeneratingThermalId] = useState<string | null>(null)

  const handleThermalPrint = async (repair: Repair) => {
    setGeneratingThermalId(repair.id)
    try {
      const pdf = await generateTallerThermalLabelPDF(repair)
      const orderNumber = repair.numero_reparacion || repair.id.slice(0, 8)
      pdf.save(`etiqueta-${String(orderNumber).replace(/[^a-zA-Z0-9-]/g, '')}.pdf`)
      toast({ title: 'Etiqueta generada', description: 'Lista para imprimir (compatible con impresoras térmicas)' })
    } catch (error) {
      console.error('Error al generar etiqueta térmica:', error)
      toast({ title: 'Error', description: 'No se pudo generar la etiqueta', variant: 'destructive' })
    } finally {
      setGeneratingThermalId(null)
    }
  }

  // --- TOGGLE EXPANSIÓN ---
  const toggleTaller = async (tallerId: string) => {
    const willExpand = selectedTallerId !== tallerId
    setSelectedTallerId(prev => (prev === tallerId ? null : tallerId))
    
    // Al colapsar, cerramos formularios de reparación
    if (!willExpand) {
      setShowRepairForm(null)
      setEditingRepairId(null)
      setEditRepairData(null)
      return
    }

    // Al expandir, cargar reparaciones del backend
    try {
      const repairs = await tallerRepairsApi.list(tallerId)
      setRepairsByTaller(prev => ({ ...prev, [tallerId]: repairs }))
    } catch (error: any) {
      toast({ title: 'Error', description: 'No se pudieron cargar las reparaciones', variant: 'destructive' })
    }
  }

  // --- KPIs ---
  const kpis = useMemo(() => {
    const allRepairs = Object.values(repairsByTaller).flat()
    const activos = talleres.filter(t => t.activo).length
    const totalRepairs = allRepairs.length
    const uniqueDevices = new Set(allRepairs.map(r => r.dispositivo)).size
    const ganancia = allRepairs.filter(r => r.pagado).reduce((sum, r) => {
      const precio = r.precio || 0
      const descuento = r.descuento || 0
      return sum + (precio - (precio * descuento / 100))
    }, 0)
    return { activos, totalRepairs, uniqueDevices, ganancia }
  }, [talleres, repairsByTaller])

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)

  // --- RENDER ---
  if (loading) {
    return (
      <div className="max-w-[1120px] mx-auto space-y-5 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-3 w-48 rounded bg-muted" />
            <div className="h-2.5 w-32 rounded bg-muted/60" />
          </div>
          <div className="h-9 w-32 rounded-lg bg-muted" />
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="border rounded-xl bg-card shadow-sm overflow-hidden p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-9 w-9 rounded-lg bg-muted shrink-0" />
                <div className="min-w-0 space-y-1.5">
                  <div className="h-3.5 w-40 rounded bg-muted" />
                  <div className="h-2.5 w-56 rounded bg-muted/60" />
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="h-5 w-20 rounded-full bg-muted" />
                <div className="h-5 w-5 rounded bg-muted" />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-[1120px] mx-auto">
        <div className="border rounded-xl bg-card shadow-sm p-10 text-center">
          <AlertCircle className="h-8 w-8 text-destructive mx-auto mb-3" />
          <p className="text-sm font-medium">Error al cargar los talleres</p>
          <p className="text-xs text-muted-foreground mt-1">{error}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => refreshTalleres()}>
            Reintentar
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary mb-1">Operación · Taller</p>
          <h1 className="text-[22px] font-bold tracking-tight text-foreground leading-none">Reparaciones Tercerizadas</h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            {talleres.filter(t => t.activo).length} taller{ talleres.filter(t => t.activo).length !== 1 ? 'es' : '' } activo{ talleres.filter(t => t.activo).length !== 1 ? 's' : '' }
            {talleres.filter(t => !t.activo).length > 0 && ` · ${talleres.filter(t => !t.activo).length} inactivo${talleres.filter(t => !t.activo).length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button size="sm" className="h-8 text-xs shadow-sm" onClick={() => setShowTallerModal(true)}>
              <Plus size={14} className="mr-1.5" /> Nuevo Taller
            </Button>
          </motion.div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-primary">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground leading-none">Talleres activos</p>
              <div className="h-6 w-6 rounded-md bg-primary/10 flex items-center justify-center">
                <Building className="h-3.5 w-3.5 text-primary" />
              </div>
            </div>
            <p className="text-[22px] font-bold leading-none tracking-tight">{kpis.activos}</p>
            <p className="text-[11px] text-muted-foreground mt-1">
              de {talleres.length} totales
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground leading-none">Total reparaciones</p>
              <div className="h-6 w-6 rounded-md bg-amber-500/10 flex items-center justify-center">
                <Wrench className="h-3.5 w-3.5 text-amber-600" />
              </div>
            </div>
            <p className="text-[22px] font-bold leading-none tracking-tight">{kpis.totalRepairs}</p>
            <p className="text-[11px] text-muted-foreground mt-1">
              en todos los talleres
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground leading-none">Equipos distintos</p>
              <div className="h-6 w-6 rounded-md bg-emerald-500/10 flex items-center justify-center">
                <Smartphone className="h-3.5 w-3.5 text-emerald-600" />
              </div>
            </div>
            <p className="text-[22px] font-bold leading-none tracking-tight">{kpis.uniqueDevices}</p>
            <p className="text-[11px] text-muted-foreground mt-1">
              dispositivos únicos
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground leading-none">Ganancia total</p>
              <div className="h-6 w-6 rounded-md bg-emerald-500/10 flex items-center justify-center">
                <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
              </div>
            </div>
            <p className="text-[22px] font-bold leading-none tracking-tight">{formatCurrency(kpis.ganancia)}</p>
            <p className="text-[11px] text-muted-foreground mt-1">
              tras descuentos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de talleres (acordeón) */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {talleres.map((taller, tallerIndex) => {
            const repairs = repairsByTaller[taller.id] || []
            const isExpanded = selectedTallerId === taller.id
            const totalRepairs = repairs.length
            const isActive = taller.activo
            const isRepairFormOpen = showRepairForm === taller.id

            return (
              <motion.div
                key={taller.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -5 }}
                transition={{ duration: 0.25, delay: tallerIndex * 0.04 }}
                className={`border rounded-xl bg-card shadow-sm overflow-hidden ${!isActive ? 'opacity-60' : ''}`}
              >
                {/* Cabecera del taller */}
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => toggleTaller(taller.id)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <motion.div
                      whileHover={{ rotate: 5 }}
                      className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"
                    >
                      <Building size={18} className="text-primary" />
                    </motion.div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-none truncate">{taller.nombre}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {taller.contacto} · {taller.telefono}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!isActive && <Badge variant="secondary" className="h-5 text-[11px]">Inactivo</Badge>}
                    <Badge variant="secondary" className="h-5 text-[11px]">
                      {totalRepairs} {totalRepairs === 1 ? 'reparación' : 'reparaciones'}
                    </Badge>
                    <motion.div
                      animate={{ rotate: isExpanded ? 90 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronRight size={18} className="text-muted-foreground" />
                    </motion.div>
                  </div>
                </div>

                {/* Contenido desplegable */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border/60 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="flex gap-1">
                            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                              <Button size="sm" variant="outline" onClick={() => handleOpenRepairForm(taller.id)}>
                                <PlusCircle size={14} className="mr-1" />
                                {isRepairFormOpen ? 'Cancelar' : 'Agregar Reparación'}
                              </Button>
                            </motion.div>
                          </div>
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" onClick={() => handleEditTaller(taller)}>
                              <Pencil size={14} className="mr-1" /> Editar
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => handleToggleTallerActivo(taller.id)}>
                              {isActive ? <PowerOff size={14} /> : <Power size={14} />}
                              {isActive ? ' Desactivar' : ' Activar'}
                            </Button>
                            <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleDeleteTaller(taller.id)}>
                              <Trash2 size={14} /> Eliminar
                            </Button>
                          </div>
                        </div>

                        {/* FORMULARIO INLINE PARA AGREGAR REPARACIONES */}
                        <AnimatePresence>
                          {isRepairFormOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden mb-4"
                            >
                              <div className="p-4 border rounded-lg bg-muted/20">
                                <h3 className="text-sm font-semibold mb-2">Agregar nueva(s) reparación(es)</h3>
                                <div className="space-y-3">
                                  {newRepairs.map((rep, index) => (
                                    <motion.div
                                      key={index}
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ duration: 0.2, delay: index * 0.05 }}
                                      className="border rounded-lg p-3 relative bg-background"
                                    >
                                      {newRepairs.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveRepairField(index)}
                                          className="absolute top-1 right-1 text-muted-foreground hover:text-destructive"
                                        >
                                          <X size={16} />
                                        </button>
                                      )}
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div>
                                          <Label htmlFor={`inline-dispositivo-${index}`}>Dispositivo *</Label>
                                          <Input
                                            id={`inline-dispositivo-${index}`}
                                            value={rep.dispositivo}
                                            onChange={(e) => handleRepairChange(index, 'dispositivo', e.target.value)}
                                            placeholder="Ej: iPhone 13"
                                          />
                                        </div>
                                        <div>
                                          <Label htmlFor={`inline-falla-${index}`}>Falla reportada *</Label>
                                          <Input
                                            id={`inline-falla-${index}`}
                                            value={rep.problema_reportado || ''}
                                            onChange={(e) => handleRepairChange(index, 'problema_reportado', e.target.value)}
                                            placeholder="Ej: Pantalla rota, no enciende..."
                                          />
                                        </div>
                                        <div>
                                          <Label htmlFor={`inline-fecha-${index}`}>Fecha de ingreso</Label>
                                          <Input
                                            id={`inline-fecha-${index}`}
                                            type="date"
                                            value={rep.fecha_ingreso?.split('T')[0] || new Date().toISOString().split('T')[0]}
                                            readOnly
                                            className="bg-muted"
                                          />
                                        </div>
                                        <div>
                                          <Label htmlFor={`inline-estado-${index}`}>Estado</Label>
                                          <select
                                            id={`inline-estado-${index}`}
                                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                            value={rep.estado}
                                            onChange={(e) => handleRepairChange(index, 'estado', e.target.value)}
                                          >
                                            {ESTADO_REPARACION_CREACION.map(opt => (
                                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                          </select>
                                        </div>
                                        <div>
                                          <Label htmlFor={`inline-prioridad-${index}`}>Prioridad *</Label>
                                          <select
                                            id={`inline-prioridad-${index}`}
                                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                            value={rep.prioridad || 'BAJA'}
                                            onChange={(e) => handleRepairChange(index, 'prioridad', e.target.value)}
                                          >
                                            <option value="BAJA">Baja</option>
                                            <option value="NORMAL">Normal</option>
                                            <option value="ALTA">Alta</option>
                                          </select>
                                        </div>
                                        <div>
                                          <Label htmlFor={`inline-precio-${index}`}>Precio ($)</Label>
                                          <Input
                                            id={`inline-precio-${index}`}
                                            type="number"
                                            value={rep.precio ?? ''}
                                            onChange={(e) => handleRepairChange(index, 'precio', e.target.value === '' ? 0 : Number(e.target.value))}
                                            placeholder="0"
                                          />
                                        </div>
                                        <div>
                                          <Label htmlFor={`inline-descuento-${index}`}>% Descuento</Label>
                                          <Input
                                            id={`inline-descuento-${index}`}
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={rep.descuento ?? ''}
                                            onChange={(e) => handleRepairChange(index, 'descuento', e.target.value === '' ? 0 : Number(e.target.value))}
                                            placeholder="0"
                                          />
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <Checkbox
                                            id={`inline-garantia-${index}`}
                                            checked={rep.tiene_garantia || false}
                                            onCheckedChange={(checked) => handleRepairChange(index, 'tiene_garantia', checked as boolean)}
                                          />
                                          <Label htmlFor={`inline-garantia-${index}`}>Garantía</Label>
                                        </div>
                                        <div>
                                          <Label htmlFor={`inline-garantia-meses-${index}`}>Garantía (meses)</Label>
                                          <Input
                                            id={`inline-garantia-meses-${index}`}
                                            type="number"
                                            min="0"
                                            value={rep.garantia_meses || ''}
                                            onChange={(e) => handleRepairChange(index, 'garantia_meses', e.target.value === '' ? 0 : Number(e.target.value))}
                                            placeholder="0"
                                            disabled={!rep.tiene_garantia}
                                          />
                                        </div>
                                      </div>
                                    </motion.div>
                                  ))}
                                  <div className="flex justify-between items-center">
                                    <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                                      <Button variant="outline" size="sm" onClick={handleAddRepairField}>
                                        <PlusCircle size={14} className="mr-1" /> Agregar otra reparación
                                      </Button>
                                    </motion.div>
                                    <div className="flex gap-2">
                                      <Button variant="outline" size="sm" onClick={() => setShowRepairForm(null)}>Cancelar</Button>
                                      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                                        <Button size="sm" onClick={() => handleSaveRepairs(taller.id)} disabled={!newRepairs.some(r => r.dispositivo?.trim())}>
                                          <Save size={14} className="mr-1" /> Guardar todas
                                        </Button>
                                      </motion.div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* LISTA DE REPARACIONES */}
                        {totalRepairs === 0 && !isRepairFormOpen ? (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center text-muted-foreground text-sm py-4"
                          >
                            No hay reparaciones para este taller
                          </motion.div>
                        ) : (
                          <>
                            {/* Barra de selección + PDF batch */}
                            {selectedRepairIds.size > 0 && (
                              <motion.div
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center justify-between mb-3 p-2 px-3 rounded-lg bg-primary/5 border border-primary/20"
                              >
                                <span className="text-sm font-medium text-primary">
                                  {selectedRepairIds.size} reparación(es) seleccionada(s)
                                </span>
                                <div className="flex gap-2">
                                  <Button variant="outline" size="sm" onClick={() => setSelectedRepairIds(new Set())}>
                                    Deseleccionar
                                  </Button>
                                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                                    <Button
                                      size="sm"
                                      onClick={handleDownloadBatchPDF}
                                      disabled={generatingBatchPdf}
                                    >
                                      <Download size={14} className="mr-1" />
                                      {generatingBatchPdf ? 'Generando...' : `Descargar PDF (${selectedRepairIds.size})`}
                                    </Button>
                                  </motion.div>
                                </div>
                              </motion.div>
                            )}

                            {/* Tabla (escritorio) */}
                            <div className="hidden sm:block overflow-x-auto">
                              <table className="w-full text-sm">
                                <thead className="sticky top-0 bg-card/80 backdrop-blur-sm">
                                  <tr className="border-b">
                                    <th className="px-3 py-2 text-center w-8">
                                      <Checkbox
                                        checked={(() => {
                                          const repairs = repairsByTaller[taller.id] || []
                                          if (repairs.length === 0) return false
                                          return repairs.every(r => selectedRepairIds.has(r.id))
                                        })()}
                                        onCheckedChange={() => toggleAllRepairsInTaller(taller.id)}
                                      />
                                    </th>
                                    <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider w-20">
                                      <span className="flex items-center gap-1"><Hash size={12} /> Orden</span>
                                    </th>
                                    <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider w-28">
                                      <span className="flex items-center gap-1"><Smartphone size={12} /> Dispositivo</span>
                                    </th>
                                    <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider w-28">
                                      <span className="flex items-center gap-1"><Wrench size={12} /> Falla</span>
                                    </th>
                                    <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider w-24">Estado</th>
                                    <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider w-20">Prioridad</th>
                                    <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider w-24">
                                      <span className="flex items-center gap-1"><Calendar size={12} /> Ingreso</span>
                                    </th>
                                    <th className="px-3 py-2 text-right font-medium text-muted-foreground uppercase tracking-wider w-20">
                                      <span className="flex items-center justify-end gap-1"><DollarSign size={12} /> Precio</span>
                                    </th>
                                    <th className="px-3 py-2 text-left font-medium text-muted-foreground uppercase tracking-wider w-20">Garantía</th>
                                    <th className="px-3 py-2 text-center font-medium text-muted-foreground uppercase tracking-wider w-20">
                                      <span className="flex items-center justify-center gap-1"><CheckCircle size={12} /> Pago</span>
                                    </th>
                                    <th className="px-3 py-2 text-right font-medium text-muted-foreground uppercase tracking-wider w-10">Acciones</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                  <AnimatePresence>
                                    {repairs.map((rep, repIndex) => {
                                      const isEditing = editingRepairId === rep.id

                                      if (isEditing && editRepairData) {
                                        return (
                                          <motion.tr
                                            key={rep.id}
                                            initial={{ opacity: 0, backgroundColor: '#dbeafe' }}
                                            animate={{ opacity: 1, backgroundColor: 'rgba(241,245,249,0.1)' }}
                                            transition={{ duration: 0.3 }}
                                            className="bg-muted/10"
                                          >
                                            <td colSpan={11} className="px-3 py-2">
                                              <div className="border rounded-lg p-3 bg-background">
                                                <div className="flex justify-between items-center mb-2">
                                                  <h4 className="text-sm font-medium">Editando reparación</h4>
                                                  <Button variant="ghost" size="sm" onClick={handleCancelEditRepair}>Cancelar</Button>
                                                </div>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                  <div>
                                                    <Label htmlFor="edit-inline-dispositivo">Dispositivo *</Label>
                                                    <Input
                                                      id="edit-inline-dispositivo"
                                                      value={editRepairData.dispositivo}
                                                      onChange={(e) => setEditRepairData({ ...editRepairData, dispositivo: e.target.value })}
                                                    />
                                                  </div>
                                                  <div>
                                                    <Label htmlFor="edit-inline-falla">Falla reportada</Label>
                                                    <Input
                                                      id="edit-inline-falla"
                                                      value={editRepairData.problema_reportado || ''}
                                                      onChange={(e) => setEditRepairData({ ...editRepairData, problema_reportado: e.target.value })}
                                                    />
                                                  </div>
                                                  <div>
                                                    <Label htmlFor="edit-inline-estado">Estado</Label>
                                                    <select
                                                      id="edit-inline-estado"
                                                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                      value={editRepairData.estado}
                                                      onChange={(e) => setEditRepairData({ ...editRepairData, estado: e.target.value })}
                                                    >
                                                      {ESTADO_REPARACION_OPTIONS.map(opt => (
                                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                      ))}
                                                    </select>
                                                  </div>
                                                  <div>
                                                    <Label htmlFor="edit-inline-prioridad">Prioridad (no editable)</Label>
                                                    <Input
                                                      id="edit-inline-prioridad"
                                                      value={editRepairData.prioridad || 'BAJA'}
                                                      readOnly
                                                      className="bg-muted"
                                                    />
                                                  </div>
                                                  <div>
                                                    <Label htmlFor="edit-inline-fecha">Fecha de ingreso</Label>
                                                    <Input
                                                      id="edit-inline-fecha"
                                                      type="date"
                                                      value={editRepairData.fecha_ingreso?.split('T')[0] || ''}
                                                      readOnly
                                                      className="bg-muted"
                                                    />
                                                  </div>
                                                  <div>
                                                    <Label htmlFor="edit-inline-precio">Precio ($)</Label>
                                                    <Input
                                                      id="edit-inline-precio"
                                                      type="number"
                                                      value={editRepairData.precio ?? ''}
                                                      onChange={(e) => setEditRepairData({ ...editRepairData, precio: e.target.value === '' ? 0 : Number(e.target.value) })}
                                                    />
                                                  </div>
                                                  <div>
                                                    <Label htmlFor="edit-inline-descuento">% Descuento</Label>
                                                    <Input
                                                      id="edit-inline-descuento"
                                                      type="number"
                                                      min="0"
                                                      max="100"
                                                      value={editRepairData.descuento ?? ''}
                                                      onChange={(e) => setEditRepairData({ ...editRepairData, descuento: e.target.value === '' ? 0 : Number(e.target.value) })}
                                                    />
                                                  </div>
                                                  <div className="flex items-center gap-2">
                                                    <Checkbox
                                                      id="edit-inline-garantia"
                                                      checked={editRepairData.tiene_garantia || false}
                                                      onCheckedChange={(checked) => setEditRepairData({ ...editRepairData, tiene_garantia: checked as boolean })}
                                                    />
                                                    <Label htmlFor="edit-inline-garantia">Garantía</Label>
                                                  </div>
                                                  <div>
                                                    <Label htmlFor="edit-inline-garantia-meses">Garantía (meses)</Label>
                                                    <Input
                                                      id="edit-inline-garantia-meses"
                                                      type="number"
                                                      min="0"
                                                      value={editRepairData.garantia_meses ?? ''}
                                                      onChange={(e) => setEditRepairData({ ...editRepairData, garantia_meses: e.target.value === '' ? 0 : Number(e.target.value) })}
                                                      disabled={!editRepairData.tiene_garantia}
                                                    />
                                                  </div>
                                                </div>
                                                <div className="flex justify-end mt-2">
                                                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                                                    <Button size="sm" onClick={handleSaveEditRepair}>Guardar cambios</Button>
                                                  </motion.div>
                                                </div>
                                              </div>
                                            </td>
                                          </motion.tr>
                                        )
                                      }

                                      // Vista normal de la fila
                                      return (
                                        <motion.tr
                                          key={rep.id}
                                          initial={{ opacity: 0, x: -8 }}
                                          animate={{ opacity: 1, x: 0 }}
                                          exit={{ opacity: 0, x: 8 }}
                                          transition={{ duration: 0.2, delay: repIndex * 0.03 }}
                                          className="hover:bg-muted/20 transition-colors"
                                        >
                                          <td className="px-3 py-2.5 text-center w-8">
                                            <Checkbox
                                              checked={selectedRepairIds.has(rep.id)}
                                              onCheckedChange={() => toggleRepairSelection(rep.id)}
                                            />
                                          </td>
                                          <td className="px-3 py-2.5 font-mono text-xs font-semibold text-primary">{rep.numero_reparacion || '—'}</td>
                                          <td className="px-3 py-2.5 font-mono text-xs">{rep.dispositivo || '—'}</td>
                                          <td className="px-3 py-2.5 text-xs text-muted-foreground max-w-[180px] truncate" title={rep.problema_reportado}>
                                            {rep.problema_reportado || '—'}
                                          </td>
                                          <td className="px-3 py-2.5">
                                            {(() => {
                                              const config = getEstadoConfig(rep.estado)
                                              return (
                                                <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border" style={{ backgroundColor: config.bgColor, color: config.textColor, borderColor: config.color + '33' }}>
                                                  <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: config.color }} />
                                                  {config.label}
                                                </span>
                                              )
                                            })()}
                                          </td>
                                          <td className="px-3 py-2.5">
                                            {(() => {
                                              const ps = getPriorityBadge(rep.prioridad || 'BAJA')
                                              return (
                                                <Badge variant="outline" className={`${ps.bg} ${ps.text} ${ps.border} border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap`}>
                                                  <span className="flex items-center gap-1">
                                                    <AlertCircle className="w-2.5 h-2.5" />
                                                    {ps.label}
                                                  </span>
                                                </Badge>
                                              )
                                            })()}
                                          </td>
                                          <td className="px-3 py-2.5 text-xs text-muted-foreground">
                                            {rep.fecha_ingreso ? new Date(rep.fecha_ingreso).toLocaleDateString('es-AR') : '—'}
                                          </td>
                                          <td className="px-3 py-2.5 text-right text-xs font-mono">${rep.precio?.toLocaleString() || '—'}</td>
                                          <td className="px-3 py-2.5 text-xs">
                                            {rep.tiene_garantia ? (
                                              <span className="text-emerald-600 font-medium">{rep.garantia_meses || 0} meses</span>
                                            ) : (
                                              <span className="text-muted-foreground">—</span>
                                            )}
                                          </td>
                                          <td className="px-3 py-2.5 text-center">
                                            {rep.pagado ? (
                                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                                                <CheckCircle className="w-2.5 h-2.5" /> Pagado
                                              </span>
                                            ) : (
                                              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-block">
                                                <button
                                                  className="inline-flex items-center gap-1 rounded-full bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:text-red-300 hover:bg-red-100 transition-colors cursor-pointer"
                                                  onClick={() => handleTogglePago(taller.id, rep.id)}
                                                >
                                                  Marcar pagado
                                                </button>
                                              </motion.div>
                                            )}
                                          </td>
                                          <td className="px-3 py-2.5 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                              <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6"
                                                title="Descargar PDF"
                                                disabled={generatingPdfId === rep.id}
                                                onClick={() => handleDownloadSinglePDF(rep)}
                                              >
                                                {generatingPdfId === rep.id
                                                  ? <span className="animate-spin h-3.5 w-3.5 border-2 border-muted-foreground border-t-transparent rounded-full" />
                                                  : <FileText size={14} className="text-muted-foreground" />
                                                }
                                              </Button>
                                              <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6"
                                                title="Etiqueta térmica"
                                                disabled={generatingThermalId === rep.id}
                                                onClick={() => handleThermalPrint(rep)}
                                              >
                                                {generatingThermalId === rep.id
                                                  ? <span className="animate-spin h-3.5 w-3.5 border-2 border-muted-foreground border-t-transparent rounded-full" />
                                                  : <Printer size={14} className="text-muted-foreground" />
                                                }
                                              </Button>
                                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleStartEditRepair(rep)}>
                                                <Edit size={14} className="text-muted-foreground" />
                                              </Button>
                                              <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive hover:text-destructive" onClick={() => handleDeleteRepair(taller.id, rep.id)}>
                                                <Trash2 size={14} />
                                              </Button>
                                            </div>
                                          </td>
                                        </motion.tr>
                                      )
                                    })}
                                  </AnimatePresence>
                                </tbody>
                              </table>
                            </div>

                            {/* Tarjetas (mobile) */}
                            <div className="sm:hidden space-y-2">
                              {repairs.map((rep) => (
                                <motion.div
                                  key={rep.id}
                                  initial={{ opacity: 0, y: 8 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className={`p-3 border border-border/50 rounded-lg bg-card hover:bg-muted/30 transition-colors ${selectedRepairIds.has(rep.id) ? 'border-primary/50 bg-primary/5' : ''}`}
                                >
                                  <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                      <Checkbox
                                        checked={selectedRepairIds.has(rep.id)}
                                        onCheckedChange={() => toggleRepairSelection(rep.id)}
                                      />
                                      <div>
                                        <p className="text-xs font-mono font-semibold text-primary">{rep.numero_reparacion || '—'}</p>
                                        <p className="text-sm font-medium">{rep.dispositivo || '—'}</p>
                                        <p className="text-xs text-muted-foreground">{rep.problema_reportado || '—'}</p>
                                      </div>
                                    </div>
                                    <div className="flex gap-1">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        disabled={generatingPdfId === rep.id}
                                        onClick={() => handleDownloadSinglePDF(rep)}
                                      >
                                        {generatingPdfId === rep.id
                                          ? <span className="animate-spin h-3.5 w-3.5 border-2 border-muted-foreground border-t-transparent rounded-full" />
                                          : <FileText size={14} />
                                        }
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        disabled={generatingThermalId === rep.id}
                                        onClick={() => handleThermalPrint(rep)}
                                      >
                                        {generatingThermalId === rep.id
                                          ? <span className="animate-spin h-3.5 w-3.5 border-2 border-muted-foreground border-t-transparent rounded-full" />
                                          : <Printer size={14} />
                                        }
                                      </Button>
                                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleStartEditRepair(rep)}>
                                        <Edit size={14} />
                                      </Button>
                                      <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => handleDeleteRepair(taller.id, rep.id)}>
                                        <Trash2 size={14} />
                                      </Button>
                                    </div>
                                  </div>
                                  <div className="flex flex-wrap gap-2 text-xs">
                                    {(() => {
                                      const config = getEstadoConfig(rep.estado)
                                      return (
                                        <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap border" style={{ backgroundColor: config.bgColor, color: config.textColor, borderColor: config.color + '33' }}>
                                          <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: config.color }} />
                                          {config.label}
                                        </span>
                                      )
                                    })()}
                                    {(() => {
                                      const ps = getPriorityBadge(rep.prioridad || 'BAJA')
                                      return (
                                        <Badge variant="outline" className={`${ps.bg} ${ps.text} ${ps.border} border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap`}>
                                          <span className="flex items-center gap-1">
                                            <AlertCircle className="w-2.5 h-2.5" />
                                            {ps.label}
                                          </span>
                                        </Badge>
                                      )
                                    })()}
                                    <span className="text-muted-foreground font-mono">${rep.precio?.toLocaleString() || '—'}</span>
                                    <span className="text-muted-foreground">
                                      {rep.fecha_ingreso ? new Date(rep.fecha_ingreso).toLocaleDateString('es-AR') : '—'}
                                    </span>
                                    {rep.pagado ? (
                                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                                        <CheckCircle className="w-2.5 h-2.5" /> Pagado
                                      </span>
                                    ) : (
                                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                        <button
                                          className="inline-flex items-center gap-1 rounded-full bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:text-red-300 hover:bg-red-100 transition-colors cursor-pointer"
                                          onClick={() => handleTogglePago(taller.id, rep.id)}
                                        >
                                          Marcar pagado
                                        </button>
                                      </motion.div>
                                    )}
                                    {rep.tiene_garantia && (
                                      <span className="text-emerald-600 font-medium">{rep.garantia_meses || 0} meses</span>
                                    )}
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </AnimatePresence>
        </div>

        {/* Modal: Nuevo Taller */}
        <Dialog open={showTallerModal} onOpenChange={setShowTallerModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Agregar Nuevo Taller</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label htmlFor="nombre">Nombre del taller *</Label>
              <Input
                id="nombre"
                value={newTaller.nombre}
                onChange={(e) => setNewTaller({ ...newTaller, nombre: e.target.value })}
                placeholder="Ej: Taller Norte"
              />
            </div>
            <div>
              <Label htmlFor="contacto">Contacto</Label>
              <Input
                id="contacto"
                value={newTaller.contacto}
                onChange={(e) => setNewTaller({ ...newTaller, contacto: e.target.value })}
                placeholder="Nombre de contacto"
              />
            </div>
            <div>
              <Label htmlFor="telefono">Teléfono</Label>
              <Input
                id="telefono"
                value={newTaller.telefono}
                onChange={(e) => setNewTaller({ ...newTaller, telefono: e.target.value })}
                placeholder="Teléfono"
              />
            </div>
            <div>
              <Label htmlFor="dni_cuit_cuil">DNI / CUIT / CUIL</Label>
              <Input
                id="dni_cuit_cuil"
                value={newTaller.dni_cuit_cuil}
                onChange={(e) => setNewTaller({ ...newTaller, dni_cuit_cuil: e.target.value })}
                placeholder="Número de documento"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTallerModal(false)}>Cancelar</Button>
            <Button onClick={handleAddTaller}>Guardar Taller</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Editar Taller */}
      <Dialog open={showEditTallerModal} onOpenChange={setShowEditTallerModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Taller</DialogTitle>
          </DialogHeader>
          {editTallerData && (
            <div className="space-y-3 py-2">
              <div>
                <Label htmlFor="edit-nombre">Nombre del taller *</Label>
                <Input
                  id="edit-nombre"
                  value={editTallerData.nombre}
                  onChange={(e) => setEditTallerData({ ...editTallerData, nombre: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-contacto">Contacto</Label>
                <Input
                  id="edit-contacto"
                  value={editTallerData.contacto}
                  onChange={(e) => setEditTallerData({ ...editTallerData, contacto: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-telefono">Teléfono</Label>
                <Input
                  id="edit-telefono"
                  value={editTallerData.telefono}
                  onChange={(e) => setEditTallerData({ ...editTallerData, telefono: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-dni">DNI / CUIT / CUIL</Label>
                <Input
                  id="edit-dni"
                  value={editTallerData.dni || ''}
                  onChange={(e) => setEditTallerData({ ...editTallerData, dni: e.target.value })}
                  placeholder="Número de documento"
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="edit-activo"
                  checked={editTallerData.activo}
                  onCheckedChange={(checked) => setEditTallerData({ ...editTallerData, activo: checked as boolean })}
                />
                <Label htmlFor="edit-activo">Taller activo</Label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditTallerModal(false)}>Cancelar</Button>
            <Button onClick={handleSaveEditTaller}>Guardar Cambios</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
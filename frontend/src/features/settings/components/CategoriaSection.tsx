import React, { useState, memo } from 'react';
import { Plus, Trash2, Pencil, Tags, Wrench, Send } from 'lucide-react';
import { EmptyState } from '@/shared/components/async/EmptyState';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import type { StockCategory, RepairStateRequest } from '../types/settings.types';
import { settingsApi } from '../services/settingsApi';
import { toast } from '@/shared/components/ui/use-toast';
import { getSectionMeta } from '../constants/settings.constants';
import { getEstadoConfig } from '@/config/estadosReparacion.config';
import { SectionHeader } from './ui/SectionHeader';
import { SettingsCard } from './ui/SettingsCard';
import { Field } from './ui/Field';
import { SettingsRow } from './ui/SettingsRow';

interface CategoriaSectionProps {
  categories: StockCategory[];
  setCategories: React.Dispatch<React.SetStateAction<StockCategory[]>>;
  repairStates: string[];
  stateRequests: RepairStateRequest[];
  setStateRequests: React.Dispatch<React.SetStateAction<RepairStateRequest[]>>;
}

export const CategoriaSection: React.FC<CategoriaSectionProps> = memo(function CategoriaSection({
  categories, setCategories,
  repairStates, stateRequests, setStateRequests,
}) {
  const meta = getSectionMeta('Categoria');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [showRequestForm, setShowRequestForm] = useState(false);
  const [newStateName, setNewStateName] = useState('');
  const [newStateMessage, setNewStateMessage] = useState('');
  const [submittingState, setSubmittingState] = useState(false);

  const addCategory = async () => {
    if (!newName.trim()) return;
    setSubmitting(true);
    try {
      const created = await settingsApi.createCategory({
        nombre: newName.trim(),
        descripcion: newDesc.trim() || undefined,
      });
      setCategories(prev => [...prev, created]);
      setNewName('');
      setNewDesc('');
      toast({ title: 'Éxito', description: 'Categoría creada correctamente' });
    } catch {
      toast({ title: 'Error', description: 'No pudimos crear la categoría. Verificá que el nombre no esté vacío e intentá de nuevo.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (cat: StockCategory) => {
    setEditingId(cat.id);
    setEditName(cat.nombre);
    setEditDesc(cat.descripcion || '');
  };

  const saveEdit = async (id: string) => {
    if (!editName.trim()) return;
    setSubmittingEdit(true);
    try {
      const updated = await settingsApi.updateCategory(id, {
        nombre: editName.trim(),
        descripcion: editDesc.trim() || undefined,
      });
      setCategories(prev => prev.map(c => (c.id === id ? updated : c)));
      setEditingId(null);
      toast({ title: 'Éxito', description: 'Categoría actualizada correctamente' });
    } catch {
      toast({ title: 'Error', description: 'No actualizamos la categoría. Verificá los datos e intentá de nuevo.', variant: 'destructive' });
    } finally {
      setSubmittingEdit(false);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await settingsApi.deleteCategory(id);
      setCategories(prev => prev.filter(c => c.id !== id));
      toast({ title: 'Éxito', description: 'Categoría eliminada correctamente' });
    } catch {
      toast({ title: 'Error', description: 'No eliminamos la categoría. Podría estar en uso. Verificá los datos e intentá de nuevo.', variant: 'destructive' });
    }
  };

  const submitStateRequest = async () => {
    if (!newStateName.trim()) return;
    setSubmittingState(true);
    try {
      const created = await settingsApi.createRepairStateRequest({
        estado_nombre: newStateName.trim(),
        mensaje: newStateMessage.trim() || undefined,
      });
      setStateRequests(prev => [created, ...prev]);
      setNewStateName('');
      setNewStateMessage('');
      setShowRequestForm(false);
      toast({ title: 'Éxito', description: 'Solicitud enviada al desarrollador correctamente' });
    } catch {
      toast({ title: 'Error', description: 'Error al enviar la solicitud', variant: 'destructive' });
    } finally {
      setSubmittingState(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <SectionHeader icon={meta.icon} eyebrow={meta.eyebrow} title={meta.label} description={meta.description} />

      <SettingsCard
        title="Agregar categoría"
        description="Creá una categoría nueva para organizar tu inventario"
        icon={<Tags size={16} />}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label="Nombre" htmlFor="categoria-nombre">
            <Input
              id="categoria-nombre"
              placeholder="Ej. Pantallas, Baterías"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="h-9 text-sm"
            />
          </Field>
          <Field label="Descripción" htmlFor="categoria-descripcion">
            <Input
              id="categoria-descripcion"
              placeholder="Descripción (opcional)"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="h-9 text-sm"
            />
          </Field>
        </div>
        <Button onClick={addCategory} disabled={submitting || !newName.trim()} size="sm" className="mt-3 h-8 text-xs">
          <Plus size={14} /> Agregar categoría
        </Button>
      </SettingsCard>

      <SettingsCard>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Categorías activas</h3>
          <span className="text-xs font-medium text-muted-foreground">{categories.length}</span>
        </div>
        {categories.length === 0 ? (
          <EmptyState icon={Tags} title="No hay categorías configuradas" description="Agregá tu primera categoría para organizar tu inventario" className="py-6" />
        ) : (
          <div className="space-y-1.5">
            {categories.map((cat) => (
              <SettingsRow key={cat.id}>
                {editingId === cat.id ? (
                  <div className="flex flex-1 flex-col gap-2 md:flex-row">
                    <Input className="flex-1 h-9 text-sm" value={editName} onChange={(e) => setEditName(e.target.value)} aria-label="Nombre" />
                    <Input className="flex-1 h-9 text-sm" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Descripción" aria-label="Descripción" />
                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={() => saveEdit(cat.id)} disabled={submittingEdit} className="h-8 text-xs">Guardar</Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingId(null)} className="h-8 text-xs">Cancelar</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">{cat.nombre}</p>
                      {cat.descripcion && <p className="text-xs text-muted-foreground">{cat.descripcion}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => startEdit(cat)} aria-label={`Editar ${cat.nombre}`} className="text-muted-foreground hover:text-primary h-7 w-7">
                        <Pencil size={14} />
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => deleteCategory(cat.id)} aria-label={`Eliminar ${cat.nombre}`} className="text-muted-foreground hover:text-destructive h-7 w-7">
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </>
                )}
              </SettingsRow>
            ))}
          </div>
        )}
      </SettingsCard>

      {/* Estados de reparación */}
      <SettingsCard
        title="Estados de reparación"
        description="Estados del flujo de reparaciones"
        icon={<Wrench size={16} />}
        actions={
          <Button variant="secondary" size="sm" onClick={() => setShowRequestForm(v => !v)} className="h-8 text-xs">
            <Send size={13} /> Solicitar
          </Button>
        }
      >
        {showRequestForm && (
          <div className="mb-4 space-y-2 rounded-lg border border-primary/20 bg-primary/5 p-3">
            <p className="text-xs font-semibold text-foreground">Solicitar un nuevo estado</p>
            <Field label="Nombre" htmlFor="nuevo-estado">
              <Input id="nuevo-estado" placeholder="Ej. Esperando repuesto del exterior" value={newStateName} onChange={(e) => setNewStateName(e.target.value)} className="h-9 text-sm" />
            </Field>
            <Field label="Motivo (opcional)" htmlFor="nuevo-estado-motivo">
              <textarea id="nuevo-estado-motivo" rows={2} className="w-full rounded border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:ring-2 focus:ring-ring/20 focus:outline-none" placeholder="¿Por qué lo necesitás?" value={newStateMessage} onChange={(e) => setNewStateMessage(e.target.value)} />
            </Field>
            <div className="flex gap-2">
              <Button size="sm" onClick={submitStateRequest} disabled={submittingState || !newStateName.trim()} className="h-8 text-xs">
                {submittingState ? 'Enviando...' : 'Enviar'}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowRequestForm(false)} className="h-8 text-xs">
                Cancelar
              </Button>
            </div>
          </div>
        )}

        {stateRequests.length > 0 && (
          <div className="mb-4">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Solicitudes</p>
            <div className="space-y-1.5">
              {stateRequests.map((req) => (
                <div key={req.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">{req.estado_nombre}</p>
                    {req.mensaje && <p className="truncate text-[11px] text-muted-foreground">{req.mensaje}</p>}
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${req.estado === 'revisado' ? 'bg-green-500/10 text-green-700 dark:text-green-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-300'}`}>
                    {req.estado === 'revisado' ? 'Revisado' : 'Pendiente'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {repairStates.length === 0 ? (
          <EmptyState title="No hay estados disponibles" className="!py-6" />
        ) : (
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {repairStates.map((state) => {
              const config = getEstadoConfig(state);
              return (
                <div key={state} className="flex items-center gap-2 rounded-md border border-border bg-muted/30 px-2.5 py-1.5">
                  <div className="size-2 shrink-0 rounded-full" style={{ backgroundColor: config.color }} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground leading-tight">{config.label}</p>
                    <p className="text-[9px] uppercase tracking-wide text-muted-foreground leading-tight">{config.fase}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SettingsCard>
    </div>
  );
});
export default CategoriaSection;

import React, { useState } from 'react';
import { Plus, Trash2, Pencil, Percent, Landmark, CreditCard } from 'lucide-react';
import { EmptyState } from '@/shared/components/async/EmptyState';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Switch } from '@/shared/components/ui/switch';
import type { TaxRate, BankAccount, PaymentMethod } from '../types/settings.types';
import { settingsApi } from '../services/settingsApi';
import { toast } from '@/shared/components/ui/use-toast';
import { getSectionMeta, SELECT_CLASS } from '../constants/settings.constants';
import { SectionHeader } from './ui/SectionHeader';
import { SettingsCard } from './ui/SettingsCard';
import { Field } from './ui/Field';
import { SettingsRow } from './ui/SettingsRow';

interface TaxesSectionProps {
  taxRates: TaxRate[];
  setTaxRates: React.Dispatch<React.SetStateAction<TaxRate[]>>;
  bankAccounts: BankAccount[];
  setBankAccounts: React.Dispatch<React.SetStateAction<BankAccount[]>>;
  paymentMethods: PaymentMethod[];
  setPaymentMethods: React.Dispatch<React.SetStateAction<PaymentMethod[]>>;
}

const SECTION_OPTIONS = [
  { value: 'reparaciones', label: 'Reparaciones' },
  { value: 'ventas', label: 'Ventas' },
  { value: 'ambos', label: 'Reparaciones y ventas' },
];

const sectionLabel = (value?: string | null) => SECTION_OPTIONS.find(s => s.value === value)?.label || value || 'Sin sección';

export const TaxesSection: React.FC<TaxesSectionProps> = ({
  taxRates, setTaxRates, bankAccounts, setBankAccounts,
  paymentMethods, setPaymentMethods,
}) => {
  const meta = getSectionMeta('taxes');
  const [newRateName, setNewRateName] = useState('');
  const [newRatePct, setNewRatePct] = useState('');
  const [newRateSection, setNewRateSection] = useState('ambos');
  const [newRateDesc, setNewRateDesc] = useState('');

  const [newAlias, setNewAlias] = useState('');
  const [newCbu, setNewCbu] = useState('');
  const [newCuenta, setNewCuenta] = useState('');
  const [newBanco, setNewBanco] = useState('');
  const [newTitular, setNewTitular] = useState('');

  const [newMethodName, setNewMethodName] = useState('');
  const [newMethodDesc, setNewMethodDesc] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);

  const [editingRateId, setEditingRateId] = useState<string | null>(null);
  const [editRateName, setEditRateName] = useState('');
  const [editRatePct, setEditRatePct] = useState('');
  const [editRateSection, setEditRateSection] = useState('');
  const [editRateDesc, setEditRateDesc] = useState('');
  const [submittingRate, setSubmittingRate] = useState(false);
  const [submittingAccount, setSubmittingAccount] = useState(false);

  const addTaxRate = async () => {
    if (!newRateName.trim() || !newRatePct) return;
    setSubmittingRate(true);
    try {
      const created = await settingsApi.createTaxRate({
        nombre: newRateName.trim(),
        porcentaje: parseFloat(newRatePct),
        seccion: newRateSection,
        descripcion: newRateDesc.trim() || undefined,
      });
      setTaxRates(prev => [...prev, created]);
      setNewRateName('');
      setNewRatePct('');
      setNewRateSection('ambos');
      setNewRateDesc('');
      toast({ title: 'Éxito', description: 'Porcentaje creado correctamente' });
    } catch {
      toast({ title: 'Error', description: 'No pudimos crear el porcentaje. Verificá los datos e intentá de nuevo.', variant: 'destructive' });
    } finally {
      setSubmittingRate(false);
    }
  };

  const toggleTaxRate = async (rate: TaxRate) => {
    try {
      const updated = await settingsApi.updateTaxRate(rate.id, { activo: !rate.activo });
      setTaxRates(prev => prev.map(r => (r.id === rate.id ? updated : r)));
    } catch {
      toast({ title: 'Error', description: 'No pudimos actualizar el estado. Verificá tu conexión e intentá de nuevo.', variant: 'destructive' });
    }
  };

  const deleteTaxRate = async (id: string) => {
    try {
      await settingsApi.deleteTaxRate(id);
      setTaxRates(prev => prev.filter(r => r.id !== id));
      toast({ title: 'Éxito', description: 'Porcentaje eliminado correctamente' });
    } catch {
      toast({ title: 'Error', description: 'No pudimos eliminar el porcentaje. Podría estar en uso. Verificá e intentá de nuevo.', variant: 'destructive' });
    }
  };

  const startEditRate = (rate: TaxRate) => {
    setEditingRateId(rate.id);
    setEditRateName(rate.nombre);
    setEditRatePct(String(rate.porcentaje));
    setEditRateSection(rate.seccion || '');
    setEditRateDesc(rate.descripcion || '');
  };

  const saveEditRate = async (id: string) => {
    if (!editRateName.trim() || !editRatePct) return;
    try {
      const updated = await settingsApi.updateTaxRate(id, {
        nombre: editRateName.trim(),
        porcentaje: parseFloat(editRatePct),
        seccion: editRateSection || undefined,
        descripcion: editRateDesc.trim() || undefined,
      });
      setTaxRates(prev => prev.map(r => (r.id === id ? updated : r)));
      setEditingRateId(null);
      toast({ title: 'Éxito', description: 'Porcentaje actualizado correctamente' });
    } catch {
      toast({ title: 'Error', description: 'No pudimos guardar los cambios. Verificá los datos e intentá de nuevo.', variant: 'destructive' });
    }
  };

  const addBankAccount = async () => {
    if (!newAlias.trim() && !newCbu.trim() && !newCuenta.trim()) return;
    setSubmittingAccount(true);
    try {
      const created = await settingsApi.createBankAccount({
        alias: newAlias.trim() || undefined,
        cbu: newCbu.trim() || undefined,
        numero_cuenta: newCuenta.trim() || undefined,
        banco: newBanco.trim() || undefined,
        titular: newTitular.trim() || undefined,
      });
      setBankAccounts(prev => [...prev, created]);
      setNewAlias('');
      setNewCbu('');
      setNewCuenta('');
      setNewBanco('');
      setNewTitular('');
      toast({ title: 'Éxito', description: 'Cuenta bancaria agregada correctamente' });
    } catch {
      toast({ title: 'Error', description: 'No pudimos agregar la cuenta. Verificá los datos e intentá de nuevo.', variant: 'destructive' });
    } finally {
      setSubmittingAccount(false);
    }
  };

  const deleteBankAccount = async (id: string) => {
    try {
      await settingsApi.deleteBankAccount(id);
      setBankAccounts(prev => prev.filter(a => a.id !== id));
      toast({ title: 'Éxito', description: 'Cuenta bancaria eliminada correctamente' });
    } catch {
      toast({ title: 'Error', description: 'No pudimos eliminar la cuenta. Verificá tu conexión e intentá de nuevo.', variant: 'destructive' });
    }
  };

  const togglePaymentMethod = async (method: PaymentMethod) => {
    try {
      const updated = await settingsApi.updatePaymentMethod(method.id, { activo: !method.activo });
      setPaymentMethods(prev => prev.map(m => (m.id === method.id ? updated : m)));
    } catch {
      toast({ title: 'Error', description: 'No pudimos actualizar el método.', variant: 'destructive' });
    }
  };

  const addPaymentMethod = async () => {
    if (!newMethodName.trim()) return;
    setSubmittingPayment(true);
    try {
      const created = await settingsApi.createPaymentMethod({
        nombre: newMethodName.trim(),
        descripcion: newMethodDesc.trim() || undefined,
      });
      setPaymentMethods(prev => [...prev, created]);
      setNewMethodName('');
      setNewMethodDesc('');
    } catch {
      toast({ title: 'Error', description: 'No pudimos agregar el método.', variant: 'destructive' });
    } finally {
      setSubmittingPayment(false);
    }
  };

  const deletePaymentMethod = async (id: string) => {
    try {
      await settingsApi.deletePaymentMethod(id);
      setPaymentMethods(prev => prev.filter(m => m.id !== id));
    } catch {
      toast({ title: 'Error', description: 'Error al eliminar el método de pago', variant: 'destructive' });
    }
  };

  const hasNewRate = newRateName.trim() && newRatePct && parseFloat(newRatePct) >= 0 && parseFloat(newRatePct) <= 100;
  const hasNewAccount = newAlias.trim() || newCbu.trim() || newCuenta.trim();

  return (
    <div className="space-y-5 pb-8">
      <SectionHeader icon={meta.icon} eyebrow={meta.eyebrow} title={meta.label} description={meta.description} />

      <SettingsCard
        title="Porcentajes"
        description="Impuestos, recargos y qué sección del sistema afectan"
        icon={<Percent size={16} />}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          <Field label="Nombre" htmlFor="rate-nombre">
            <Input id="rate-nombre" placeholder="Ej. IVA" value={newRateName} onChange={(e) => setNewRateName(e.target.value)} className="h-9 text-sm" />
          </Field>
          <Field label="Porcentaje" htmlFor="rate-pct">
            <div className="relative">
              <Input id="rate-pct" type="number" step="0.01" className={parseFloat(newRatePct) > 100 || parseFloat(newRatePct) < 0 ? 'pr-8 border-destructive/50 text-destructive h-9 text-sm' : 'pr-8 h-9 text-sm'} placeholder="21" value={newRatePct} onChange={(e) => setNewRatePct(e.target.value)} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">%</span>
              {parseFloat(newRatePct) > 100 && <p className="mt-1 text-xs text-destructive">El porcentaje debe ser entre 0 y 100</p>}
              {parseFloat(newRatePct) < 0 && <p className="mt-1 text-xs text-destructive">El porcentaje no puede ser negativo</p>}
            </div>
          </Field>
          <Field label="Sección" htmlFor="rate-seccion">
            <select id="rate-seccion" className={SELECT_CLASS} value={newRateSection} onChange={(e) => setNewRateSection(e.target.value)}>
              {SECTION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </Field>
          <Field label="Descripción" htmlFor="rate-desc">
            <Input id="rate-desc" placeholder="Opcional" value={newRateDesc} onChange={(e) => setNewRateDesc(e.target.value)} className="h-9 text-sm" />
          </Field>
        </div>
        <Button onClick={addTaxRate} disabled={submittingRate || !hasNewRate} size="sm" className="mt-3 h-8 text-xs">
          <Plus size={14} /> Agregar porcentaje
        </Button>

        <div className="mt-3 space-y-1.5">
          {taxRates.length === 0 && <EmptyState icon={Percent} title="No hay porcentajes configurados" description="Configá los porcentajes de impuesto que se aplicarán" className="py-6" />}
          {taxRates.map((rate) => (
            <SettingsRow key={rate.id}>
              {editingRateId === rate.id ? (
                <div className="flex flex-1 flex-col gap-2 md:flex-row">
                  <Input className="flex-1 h-9 text-sm" value={editRateName} onChange={(e) => setEditRateName(e.target.value)} aria-label="Nombre" />
                  <div className="relative">
                    <Input type="number" step="0.01" className="w-full pr-8 md:w-24 h-9 text-sm" value={editRatePct} onChange={(e) => setEditRatePct(e.target.value)} aria-label="Porcentaje" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">%</span>
                  </div>
                  <select className={SELECT_CLASS} value={editRateSection} onChange={(e) => setEditRateSection(e.target.value)} aria-label="Sección">
                    {SECTION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                  <div className="flex items-center gap-2">
                    <Button size="sm" onClick={() => saveEditRate(rate.id)} className="h-8 text-xs">Guardar</Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingRateId(null)} className="h-8 text-xs">Cancelar</Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="shrink-0 rounded-lg bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">{Number(rate.porcentaje)}%</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">{rate.nombre}</p>
                      <p className="truncate text-xs text-muted-foreground">{sectionLabel(rate.seccion)}{rate.descripcion ? ` · ${rate.descripcion}` : ''}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Switch checked={rate.activo} onCheckedChange={() => toggleTaxRate(rate)} aria-label={`Activar ${rate.nombre}`} />
                    <Button variant="ghost" size="icon-sm" onClick={() => startEditRate(rate)} aria-label={`Editar ${rate.nombre}`} className="text-muted-foreground hover:text-primary h-7 w-7"><Pencil size={14} /></Button>
                    <Button variant="ghost" size="icon-sm" onClick={() => deleteTaxRate(rate.id)} aria-label={`Eliminar ${rate.nombre}`} className="text-muted-foreground hover:text-destructive h-7 w-7"><Trash2 size={14} /></Button>
                  </div>
                </>
              )}
            </SettingsRow>
          ))}
        </div>
      </SettingsCard>

      <SettingsCard
        title="Cuentas bancarias"
        description="Datos bancarios que aparecerán en facturas"
        icon={<Landmark size={16} />}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          <Field label="Alias" htmlFor="banco-alias">
            <Input id="banco-alias" placeholder="Alias" value={newAlias} onChange={(e) => setNewAlias(e.target.value)} className="h-9 text-sm" />
          </Field>
          <Field label="CBU" htmlFor="banco-cbu">
            <Input id="banco-cbu" placeholder="CBU" value={newCbu} onChange={(e) => setNewCbu(e.target.value)} className="h-9 text-sm" />
          </Field>
          <Field label="Número de cuenta" htmlFor="banco-cuenta">
            <Input id="banco-cuenta" placeholder="Número de cuenta" value={newCuenta} onChange={(e) => setNewCuenta(e.target.value)} className="h-9 text-sm" />
          </Field>
          <Field label="Banco" htmlFor="banco-nombre">
            <Input id="banco-nombre" placeholder="Banco" value={newBanco} onChange={(e) => setNewBanco(e.target.value)} className="h-9 text-sm" />
          </Field>
          <Field label="Titular" htmlFor="banco-titular">
            <Input id="banco-titular" placeholder="Titular" value={newTitular} onChange={(e) => setNewTitular(e.target.value)} className="h-9 text-sm" />
          </Field>
        </div>
        <Button onClick={addBankAccount} disabled={submittingAccount || !hasNewAccount} size="sm" className="mt-3 h-8 text-xs">
          <Plus size={14} /> Agregar cuenta
        </Button>

        <div className="mt-3 space-y-1.5">
          {bankAccounts.length === 0 && <EmptyState icon={Landmark} title="No hay cuentas bancarias" description="Agregá una cuenta para mostrarla en facturas" className="py-6" />}
          {bankAccounts.map((account) => (
            <SettingsRow key={account.id} left={<div className="min-w-0"><p className="text-sm font-semibold text-foreground">{account.banco || account.titular || 'Cuenta bancaria'}</p><p className="truncate text-xs text-muted-foreground">{[account.alias && `Alias: ${account.alias}`, account.cbu && `CBU: ${account.cbu}`, account.numero_cuenta && `Cuenta: ${account.numero_cuenta}`, account.titular && `Titular: ${account.titular}`].filter(Boolean).join(' · ')}</p></div>} right={<Button variant="ghost" size="icon-sm" onClick={() => deleteBankAccount(account.id)} aria-label="Eliminar" className="text-muted-foreground hover:text-destructive h-7 w-7"><Trash2 size={14} /></Button>} />
          ))}
        </div>
      </SettingsCard>

      {/* Métodos de pago */}
      <SettingsCard
        title="Métodos de pago"
        description="Opciones de pago disponibles durante el checkout"
        icon={<CreditCard size={16} />}
      >
        <div className="space-y-1.5">
          {paymentMethods.map((method) => (
            <SettingsRow
              key={method.id}
              left={<div className="min-w-0"><p className="text-sm font-medium text-foreground">{method.nombre}</p>{method.descripcion && <p className="text-[11px] text-muted-foreground">{method.descripcion}</p>}</div>}
              right={
                <>
                  <Button variant="ghost" size="icon-sm" onClick={() => deletePaymentMethod(method.id)} aria-label={`Eliminar ${method.nombre}`} className="text-muted-foreground hover:text-destructive h-7 w-7"><Trash2 size={14} /></Button>
                  <Switch checked={method.activo} onCheckedChange={() => togglePaymentMethod(method)} aria-label={`Activar ${method.nombre}`} />
                </>
              }
            />
          ))}
          {paymentMethods.length === 0 && <EmptyState title="No hay métodos de pago configurados" className="!py-6" />}
        </div>

        <div className="mt-3 space-y-2 rounded-lg border border-dashed border-border p-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Field label="Nombre" htmlFor="metodo-nombre">
              <Input id="metodo-nombre" placeholder="Ej. Mercado Pago" value={newMethodName} onChange={(e) => setNewMethodName(e.target.value)} className="h-9 text-sm" />
            </Field>
            <Field label="Descripción (opcional)" htmlFor="metodo-desc">
              <Input id="metodo-desc" placeholder="Ej. Efectivo o transferencia" value={newMethodDesc} onChange={(e) => setNewMethodDesc(e.target.value)} className="h-9 text-sm" />
            </Field>
          </div>
          <Button onClick={addPaymentMethod} disabled={submittingPayment || !newMethodName.trim()} size="sm" className="h-8 text-xs">
            <Plus size={14} /> Agregar
          </Button>
        </div>
      </SettingsCard>
    </div>
  );
};
export default TaxesSection;

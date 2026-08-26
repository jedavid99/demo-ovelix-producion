import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, Save, Clipboard, Wrench, User, Smartphone, FileText, Shield, Phone, Hash } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuickRepair } from '../../hooks/quickRepair/useQuickRepair';
import { QuickRepairFormProps } from '../../types/quickRepair/quickRepair.types';
import QuickRepairStep1 from '../../components/quickRepair/QuickRepairStep1';
import QuickRepairStep2 from '../../components/quickRepair/QuickRepairStep2';
import QuickRepairStep3 from '../../components/quickRepair/QuickRepairStep3';
import QuickRepairStep4 from '../../components/quickRepair/QuickRepairStep4';

const STEP_META = [
  { id: 1, label: 'Cliente', desc: 'Quién trae el equipo', icon: User },
  { id: 2, label: 'Dispositivo', desc: 'Marca, modelo y acceso', icon: Smartphone },
  { id: 3, label: 'Falla', desc: 'Qué reporta el cliente', icon: Wrench },
  { id: 4, label: 'Entrega', desc: 'Costo y garantía', icon: FileText },
];

export const QuickRepairPage: React.FC<QuickRepairFormProps> = (props) => {
  const navigate = useNavigate();
  const qr = useQuickRepair(props);
  const pct = (qr.step / 4) * 100;

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-background -m-4 md:-m-6 p-4 md:p-6">
      <div className="max-w-[1120px] mx-auto">
        {/* Header: thesis */}
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">Mostrador · Recepción</p>
            <h1 className="text-2xl font-bold tracking-tight leading-none mt-1">Recibir equipo</h1>
            <p className="text-sm text-muted-foreground mt-1">Ficha técnica en 4 pasos — el ticket se imprime al crear</p>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Mostrador abierto
          </div>
        </div>

        {/* Progress */}
        <div className="h-1 w-full bg-border rounded-full overflow-hidden mb-5">
          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.4 }} className="h-full bg-gradient-to-r from-primary to-indigo-600" />
        </div>

        <div className="grid lg:grid-cols-[1.65fr_0.9fr] gap-5 items-start">
          {/* Left: wizard */}
          <div className="min-w-0">
            {/* Stepper: horizontal on mobile, vertical timeline signature on desktop */}
            <div className="rounded-xl border bg-card p-3 mb-4">
              {/* Mobile: pills */}
              <div className="flex lg:hidden items-center justify-between gap-1">
                {STEP_META.map((s) => {
                  const active = qr.step === s.id;
                  const done = qr.step > s.id;
                  return (
                    <div key={s.id} className={`flex-1 flex items-center gap-2 rounded-lg px-2 py-1.5 border ${active ? 'bg-primary text-white border-primary' : done ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-muted border-transparent text-muted-foreground'}`}>
                      <span className={`h-6 w-6 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${active ? 'bg-white/20' : done ? 'bg-primary text-white' : 'bg-background border'}`}>
                        {done ? '✓' : s.id}
                      </span>
                      <span className="text-xs font-medium truncate hidden sm:inline">{s.label}</span>
                    </div>
                  );
                })}
              </div>
              {/* Desktop: timeline */}
              <div className="hidden lg:flex items-center justify-between">
                {STEP_META.map((s, idx) => {
                  const Icon = s.icon;
                  const active = qr.step === s.id;
                  const done = qr.step > s.id;
                  return (
                    <React.Fragment key={s.id}>
                      <div className="flex items-center gap-3">
                        <div className={`h-9 w-9 rounded-xl flex items-center justify-center border-2 transition-colors ${active ? 'bg-primary border-primary text-white shadow-sm' : done ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-muted border-border text-muted-foreground'}`}>
                          {done ? <span className="text-sm">✓</span> : <Icon className="h-4 w-4" />}
                        </div>
                        <div className="leading-tight">
                          <p className={`text-xs font-semibold ${active ? 'text-foreground' : done ? 'text-emerald-700' : 'text-muted-foreground'}`}>{s.label}</p>
                          <p className="text-[11px] text-muted-foreground hidden xl:block">{s.desc}</p>
                        </div>
                      </div>
                      {idx < 3 && <div className={`flex-1 mx-3 h-px ${qr.step > s.id ? 'bg-emerald-500' : 'bg-border'} hidden lg:block`} />}
                    </React.Fragment>
                  );
                })}
              </div>
              <p className="text-[11px] text-muted-foreground mt-2 lg:hidden">Paso {qr.step} de 4 · {STEP_META[qr.step - 1].desc}</p>
            </div>

            <AnimatePresence>
              {qr.error && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-4 p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl flex items-center gap-2 text-sm">
                  <X className="w-4 h-4 shrink-0" />
                  <span>{qr.error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="rounded-xl border bg-card shadow-sm p-5">
              <AnimatePresence mode="wait">
                {qr.step === 1 && <QuickRepairStep1 {...qr} />}
                {qr.step === 2 && <QuickRepairStep2 {...qr} />}
                {qr.step === 3 && <QuickRepairStep3 {...qr} />}
                {qr.step === 4 && <QuickRepairStep4 {...qr} />}
              </AnimatePresence>
            </div>

            <div className="flex gap-3 mt-4">
              <button
                onClick={qr.step === 1 ? (props.onCancel || (() => navigate('/reparaciones/list'))) : qr.handleBack}
                className="flex-1 h-10 px-4 bg-card border rounded-xl hover:bg-muted transition-colors font-medium text-sm"
              >
                {qr.step === 1 ? 'Cancelar' : 'Atrás'}
              </button>
              {qr.step < 4 ? (
                <button
                  onClick={qr.handleNext}
                  className="flex-1 h-10 px-4 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors font-medium text-sm shadow-sm flex items-center justify-center gap-1.5"
                >
                  Siguiente <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={qr.handleSubmit}
                  disabled={qr.loading}
                  className="flex-1 h-10 px-4 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors font-medium text-sm shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {qr.loading ? 'Guardando…' : 'Crear orden'}
                </button>
              )}
            </div>
          </div>

          {/* Right: live ticket — signature */}
          <div className="hidden lg:block sticky top-6">
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
              <div className="h-1 w-full bg-[repeating-linear-gradient(45deg,#F59E0B_0_8px,#111827_8px_16px)]" />
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold tracking-widest uppercase text-muted-foreground flex items-center gap-1.5"><Clipboard className="h-3.5 w-3.5" /> Ficha</p>
                  <span className="text-[11px] font-mono bg-muted px-2 py-1 rounded-md flex items-center gap-1"><Hash className="h-3 w-3" /> {new Date().getFullYear()}-····</span>
                </div>
                <div className="mt-3 rounded-lg border-2 border-dashed p-3 space-y-2 bg-muted/20">
                  <div className="flex justify-between text-xs"><span className="text-muted-foreground">Cliente</span><span className="font-medium truncate max-w-[140px] text-right">{qr.selectedClient?.nombre_completo || qr.newClient.nombre || '—'}</span></div>
                  <div className="flex justify-between text-xs"><span className="text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> Tel</span><span className="font-medium">{qr.selectedClient?.telefono || qr.newClient.telefono || '—'}</span></div>
                  <div className="h-px bg-border border-dashed" />
                  <div className="flex justify-between text-xs"><span className="text-muted-foreground">Equipo</span><span className="font-medium truncate max-w-[140px] text-right">{[qr.selectedDeviceType, qr.selectedBrand, qr.model].filter(Boolean).join(' ') || '—'}</span></div>
                  <div className="flex justify-between text-xs"><span className="text-muted-foreground">Falla</span><span className="font-medium truncate max-w-[140px] text-right">{qr.issue ? `${qr.issue.slice(0, 22)}${qr.issue.length > 22 ? '…' : ''}` : '—'}</span></div>
                  {qr.priority && <div className="flex justify-between text-xs"><span className="text-muted-foreground">Prioridad</span><span className="font-medium capitalize">{qr.priority}</span></div>}
                </div>
                <div className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground">
                  <Shield className="h-3 w-3" /> Se imprime QR para seguimiento al crear
                </div>
              </div>
              <div className="px-4 py-2 bg-muted/30 border-t flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Paso {qr.step}/4</span>
                <span className="font-mono">{Math.round(pct)}%</span>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground mt-2 px-1"> Consejo: Enter avanza al siguiente paso cuando el campo está completo.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickRepairPage;

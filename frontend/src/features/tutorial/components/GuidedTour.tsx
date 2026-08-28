import React, { Component, type ReactNode, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Tour from 'reactour'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/shared/components/ui/button'
import { GraduationCap, X, ArrowRight, ArrowLeft, Clock } from 'lucide-react'
import { useTutorial } from '../hooks/useTutorial'
import { getTutorialByRoute } from '../constants'
import { isPublicPage } from '@/services/api'

class TourBoundary extends Component<{ onReset: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onReset() }
  render() { if (this.state.failed) return null; return this.props.children }
}

export const GuidedTour: React.FC = () => {
  const { isOpen, section, steps, closeTour, openTour, pendingSection, markSeen, isDisabled, setDisabled } = useTutorial()
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const [dontShowAgain, setDontShowAgain] = useState(false)

  useEffect(() => {
    if (location.pathname.startsWith('/developer')) return
    if (isDisabled) return
    if (pendingSection) {
      const current = getTutorialByRoute(location.pathname)
      if (current?.id === pendingSection.id) openTour(pendingSection)
      return
    }
    if (isOpen && section) {
      const current = getTutorialByRoute(location.pathname)
      if (current?.id !== section.id) closeTour()
    }
  }, [location.pathname, pendingSection, isOpen, section, isDisabled, openTour, closeTour])

  useEffect(() => {
    setDontShowAgain(false)
  }, [section?.id])

  useEffect(() => {
    if (!isOpen && isAuthenticated && section) markSeen(section.id)
  }, [isOpen, isAuthenticated, section, markSeen])

  const handleCloseTour = () => {
    if (dontShowAgain) setDisabled(true)
    closeTour()
  }

  if (!isAuthenticated || isPublicPage(location.pathname) || !section || steps.length === 0 || isDisabled) return null

  const estimatedMin = Math.max(1, Math.ceil(steps.length * 0.5))

  return (
    <TourBoundary onReset={closeTour}>
      <Tour
        key={section.id}
        isOpen={isOpen}
        onRequestClose={handleCloseTour}
        steps={steps}
        rounded={12}
        accentColor="#4338CA"
        showNavigation={false}
        showCloseButton={false}
        showButtons={false}
        showNumber={false}
        disableInteraction={false}
        closeWithMask={false}
        maskSpace={10}
        disableFocusLock
        lastStepNextButton={<span>Finalizar</span>}
        CustomHelper={({ current, totalSteps, gotoStep, close, content }) => {
          const progress = ((current + 1) / totalSteps) * 100
          return (
            <div className="w-[380px] max-w-[92vw] overflow-hidden rounded-2xl border bg-card shadow-[0_20px_60px_rgba(0,0,0,0.22)]">
              {/* Signature top: workbench stripe + progress */}
              <div className="h-1.5 w-full bg-[repeating-linear-gradient(45deg,#4338CA_0_10px,#F59E0B_10px_20px)]" />
              <div className="h-1 w-full bg-muted">
                <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>

              {/* Header */}
              <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/15 flex items-center justify-center">
                    <GraduationCap className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold tracking-widest uppercase text-muted-foreground leading-none">{section.title}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Clock className="h-3 w-3" /> {estimatedMin} min · paso {current + 1} de {totalSteps}</p>
                  </div>
                </div>
                <button onClick={handleCloseTour} className="h-7 w-7 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground" aria-label="Cerrar tour">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Content — distinctive blueprint paper */}
              <div className="mx-3 rounded-xl border bg-[#FFFBEB] dark:bg-muted/20 p-4 relative overflow-hidden">
                <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #4338CA 1px, transparent 0)', backgroundSize: '16px 16px' }} />
                <div className="relative">
                  <div className="text-sm leading-relaxed text-foreground">
                    {typeof content === 'function' ? content({ close, goTo: gotoStep, step: current, inDOM: true }) : content}
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex gap-1.5">
                    {Array.from({ length: totalSteps }).map((_, i) => (
                      <button
                        key={i}
                        aria-label={`Ir al paso ${i + 1}`}
                        onClick={() => gotoStep(i)}
                        className={`h-1.5 rounded-full transition-all ${i === current ? 'w-6 bg-primary' : i < current ? 'w-3 bg-primary/40' : 'w-3 bg-border'}`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-mono text-muted-foreground">{String(current + 1).padStart(2, '0')}/{String(totalSteps).padStart(2, '0')}</span>
                </div>

                <label className="flex items-center gap-2 mt-3 text-xs text-muted-foreground cursor-pointer select-none">
                  <input type="checkbox" checked={dontShowAgain} onChange={(e) => setDontShowAgain(e.target.checked)} className="h-3.5 w-3.5 rounded border-input" />
                  No mostrar de nuevo
                </label>

                <div className="flex gap-2 mt-4">
                  {current > 0 ? (
                    <Button variant="outline" size="sm" className="flex-1 h-9" onClick={() => gotoStep(current - 1)}>
                      <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Atrás
                    </Button>
                  ) : (
                    <Button variant="ghost" size="sm" className="flex-1 h-9" onClick={handleCloseTour}>Saltar</Button>
                  )}
                  <Button size="sm" className="flex-1 h-9 shadow-sm" onClick={() => (current < totalSteps - 1 ? gotoStep(current + 1) : handleCloseTour())}>
                    {current < totalSteps - 1 ? <>Siguiente <ArrowRight className="h-3.5 w-3.5 ml-1" /></> : 'Finalizar'}
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground text-center mt-2">Tip: Usa Esc para cerrar, ← → para navegar</p>
              </div>
            </div>
          )
        }}
      />
    </TourBoundary>
  )
}

export const HelpTourButton: React.FC = () => {
  const { openTourForRoute } = useTutorial()
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const [pulse, setPulse] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setPulse(false), 4000)
    return () => clearTimeout(t)
  }, [location.pathname])

  if (!isAuthenticated || isPublicPage(location.pathname) || location.pathname.startsWith('/developer')) return null
  const currentTour = getTutorialByRoute(location.pathname)
  if (!currentTour) return null

  return (
    <button
      data-tour="help-button"
      onClick={() => openTourForRoute(location.pathname)}
      aria-label={`Reiniciar tutorial: ${currentTour.title}`}
      className="fixed bottom-[84px] right-6 z-40 group flex items-center gap-2 h-10 pl-3 pr-4 rounded-full bg-primary text-primary-foreground shadow-[0_8px_24px_rgba(67,56,202,0.35)] hover:shadow-[0_8px_32px_rgba(67,56,202,0.45)] hover:scale-[1.02] transition-all max-w-[calc(100vw-24px)]"
    >
      <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
        {pulse && <span className="absolute inset-0 rounded-full bg-white/20 animate-ping" />}
        <GraduationCap size={18} className="relative" />
      </span>
      <span className="text-xs font-semibold hidden sm:inline max-w-[160px] truncate">{currentTour.title}</span>
      <span className="hidden sm:inline text-xs opacity-80">· Ver tour</span>
    </button>
  )
}

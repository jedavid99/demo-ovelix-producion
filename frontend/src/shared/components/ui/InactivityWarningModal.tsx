import { motion, AnimatePresence } from 'framer-motion';
import { Clock, LogOut } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function InactivityWarningModal() {
  const { showInactivityWarning, inactivityCountdown, extendSession, logout } = useAuth();

  return (
    <AnimatePresence>
      {showInactivityWarning && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            className="relative w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl p-6 space-y-5"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
            exit={{ opacity: 0, scale: 0.95, y: 10, transition: { duration: 0.15 } }}
          >
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 shrink-0">
                <Clock size={22} className="text-amber-600 dark:text-amber-400" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-foreground">Sesión por expirar</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Tu sesión se cerrará por inactividad en{' '}
                  <strong className="text-foreground tabular-nums">{formatTime(inactivityCountdown)}</strong>
                </p>
              </div>
            </div>

            {/* Countdown bar */}
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-amber-500 rounded-full"
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: inactivityCountdown, ease: 'linear' }}
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                className="h-9 gap-1.5 text-xs font-medium border-border/60"
              >
                <LogOut size={14} /> Cerrar sesión
              </Button>
              <Button
                size="sm"
                onClick={extendSession}
                className="h-9 text-xs font-medium shadow-sm"
              >
                Mantener sesión
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

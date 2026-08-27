import React, { useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import { Landmark, Wallet, RefreshCw, Plug } from 'lucide-react';
import { EmptyState } from '@/shared/components/async/EmptyState';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import type { Integration } from '../types/settings.types';
import { settingsApi } from '../services/settingsApi';
import { toast } from '@/shared/components/ui/use-toast';
import { getSectionMeta } from '../constants/settings.constants';
import { SectionHeader } from './ui/SectionHeader';
import { SettingsCard } from './ui/SettingsCard';

interface ApiSectionProps {
  integrations: Integration[];
  setIntegrations: React.Dispatch<React.SetStateAction<Integration[]>>;
}

export const ApiSection: React.FC<ApiSectionProps> = ({ integrations, setIntegrations }) => {
  const meta = getSectionMeta('api');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const toggleIntegration = async (integration: Integration) => {
    setTogglingId(integration.id);
    try {
      const updated = await settingsApi.updateIntegration(integration.id, !integration.conectado);
      setIntegrations(prev => prev.map(i => (i.id === integration.id ? updated : i)));
      toast({ title: 'Éxito', description: `${renderName(integration.nombre)} ${integration.conectado ? 'desconectado' : 'conectado'} correctamente` });
    } catch (e: any) {
      const msg = e?.response?.data?.message || 'No pudimos conectar con el servicio. Verificá tus credenciales e intentá de nuevo.';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    } finally {
      setTogglingId(null);
    }
  };

  const refreshIntegrations = async () => {
    setRefreshing(true);
    try {
      const data = await settingsApi.getIntegrations();
      setIntegrations(data);
      toast({ title: 'Éxito', description: 'Estado de las integraciones actualizado' });
    } catch {
      toast({ title: 'Error', description: 'No pudimos refrescar el estado. Verificá tu conexión e intentá de nuevo.', variant: 'destructive' });
    } finally {
      setRefreshing(false);
    }
  };

  const renderIcon = (nombre: string) => {
    if (nombre === 'whatsapp') return <FaWhatsapp size={24} className="text-success" />;
    if (nombre === 'arca') return <Landmark size={24} className="text-primary" />;
    if (nombre === 'mobbex') return <Wallet size={24} className="text-purple-600" />;
    return null;
  };

  const renderName = (nombre: string) => {
    if (nombre === 'whatsapp') return 'WhatsApp';
    if (nombre === 'arca') return 'ARCA';
    if (nombre === 'mobbex') return 'Mobbex';
    return nombre;
  };

  return (
    <div className="space-y-6 pb-8">
      <SectionHeader
        icon={meta.icon}
        eyebrow={meta.eyebrow}
        title={meta.label}
        description={meta.description}
        actions={
          <Button variant="outline" size="sm" onClick={refreshIntegrations} disabled={refreshing}>
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> {refreshing ? 'Actualizando...' : 'Refrescar estado'}
          </Button>
        }
      />

      <SettingsCard title="APIs conectadas" description="Servicios de terceros vinculados a tu cuenta" icon={<Plug size={18} />}>
        {integrations.length === 0 ? (
          <EmptyState
            icon={Plug}
            title="Sin integraciones conectadas"
            description="Conectá servicios externos como WhatsApp, ARCA o Mobbex para automatizar tu flujo de trabajo y recibir notificaciones automáticas."
            className="py-8"
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {integrations.map((integration) => (
              <div key={integration.id} className="flex flex-col rounded-xl border border-border bg-muted/40 dark:bg-muted/20 p-4 transition-colors hover:border-primary/30">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex size-9 items-center justify-center rounded-lg border border-border bg-card shadow-sm">
                    {renderIcon(integration.nombre)}
                  </div>
                  <Badge variant={integration.conectado ? 'success' : 'secondary'}>
                    {integration.conectado ? 'Conectado' : 'No conectado'}
                  </Badge>
                </div>
                <h3 className="text-sm font-semibold text-foreground">{renderName(integration.nombre)}</h3>
                {integration.estado_real && (
                  <p className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">
                    Estado de sesión: {integration.estado_real}
                  </p>
                )}
                <p className="mb-3 mt-1 text-xs leading-relaxed text-muted-foreground">{integration.descripcion}</p>
                {integration.nombre === 'whatsapp' ? (
                  <Button asChild className="mt-auto w-full" size="sm">
                    <a href="/whatsapp">
                      {integration.conectado ? 'Gestionar sesión' : 'Conectar WhatsApp'}
                    </a>
                  </Button>
                ) : (
                  <Button
                    className="mt-auto w-full"
                    size="sm"
                    variant={integration.conectado ? 'outline' : 'default'}
                    onClick={() => toggleIntegration(integration)}
                    disabled={togglingId === integration.id}
                  >
                    {integration.conectado ? 'Desconectar' : 'Conectar cuenta'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </SettingsCard>
    </div>
  );
};
export default ApiSection;
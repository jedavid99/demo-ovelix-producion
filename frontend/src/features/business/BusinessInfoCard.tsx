import React, { memo } from 'react';
import { Mail, Phone, MapPin, Globe, Clock, Edit, CreditCard, Calendar, Globe2, Timer, Banknote } from 'lucide-react';
import { BusinessInfo } from '@/types/businessInfo.types';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';

interface BusinessInfoCardProps {
  businessInfo: BusinessInfo;
  onEdit: () => void;
}

const DataItem = memo(function DataItem({ icon: Icon, label, value, href }: { icon: React.ElementType; label: string; value: string; href?: string }) {
  return (
    <div className="flex items-start gap-2 min-w-0">
      <Icon size={14} className="text-muted-foreground shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="text-[11px] leading-tight text-muted-foreground">{label}</p>
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline truncate block">
            {value}
          </a>
        ) : (
          <p className="text-sm font-medium text-foreground truncate">{value}</p>
        )}
      </div>
    </div>
  );
});

const CURRENCY_LABELS: Record<string, string> = { ARS: 'ARS ($)', USD: 'USD ($)', EUR: 'EUR (€)' };
const DATE_FORMAT_LABELS: Record<string, string> = { 'DD/MM/YYYY': 'DD/MM/YYYY', 'MM/DD/YYYY': 'MM/DD/YYYY', 'YYYY-MM-DD': 'YYYY-MM-DD' };
const TIMEZONE_LABELS: Record<string, string> = {
  'America/Argentina/Buenos_Aires': 'Buenos Aires (UTC-3)',
  'America/Argentina/Cordoba': 'Córdoba (UTC-3)',
  'America/Argentina/Mendoza': 'Mendoza (UTC-3)',
  'America/Argentina/Ushuaia': 'Ushuaia (UTC-3)',
};

export const BusinessInfoCard: React.FC<BusinessInfoCardProps> = memo(function BusinessInfoCard({ businessInfo, onEdit }) {
  const getInitials = (name: string) =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const days = [
    { abbr: 'Lu', hours: businessInfo.horarios?.lunes || '-' },
    { abbr: 'Ma', hours: businessInfo.horarios?.martes || '-' },
    { abbr: 'Mi', hours: businessInfo.horarios?.miercoles || '-' },
    { abbr: 'Ju', hours: businessInfo.horarios?.jueves || '-' },
    { abbr: 'Vi', hours: businessInfo.horarios?.viernes || '-' },
    { abbr: 'Sa', hours: businessInfo.horarios?.sabado || '-' },
    { abbr: 'Do', hours: businessInfo.horarios?.domingo || '-' },
  ];

  const fullAddress = [businessInfo.direccion, businessInfo.ciudad, businessInfo.provincia, businessInfo.codigo_postal].filter(Boolean).join(', ');

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
      {/* Header: identity strip */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
        {businessInfo.logo_url ? (
          <img src={businessInfo.logo_url} alt="Logo" loading="lazy" className="w-12 h-12 object-contain rounded-lg border border-border shrink-0" />
        ) : (
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20 shrink-0">
            <span className="text-base font-bold text-primary">{getInitials(businessInfo.nombre_negocio)}</span>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-foreground truncate">{businessInfo.nombre_negocio}</h2>
            <Badge className="shrink-0 text-[10px] px-1.5 py-0 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Activo</Badge>
          </div>
          <p className="text-sm text-muted-foreground truncate">{businessInfo.propietario_nombre}</p>
        </div>
        <Button onClick={onEdit} variant="outline" size="sm" className="shrink-0">
          <Edit className="w-3.5 h-3.5 mr-1.5" />
          Editar
        </Button>
      </div>

      {/* Data grid: contact + address */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 px-4 py-3 border-b border-border">
        <DataItem icon={Mail} label="Email" value={businessInfo.email} />
        <DataItem icon={Phone} label="Teléfono" value={businessInfo.telefono} />
        <DataItem icon={CreditCard} label="CUIT/CUIL" value={businessInfo.cuit || '-'} />
        {businessInfo.sitio_web && <DataItem icon={Globe} label="Sitio Web" value={businessInfo.sitio_web} href={businessInfo.sitio_web} />}
        {fullAddress && <DataItem icon={MapPin} label="Dirección" value={fullAddress} />}
      </div>

      {/* Descripción */}
      {businessInfo.descripcion && (
        <div className="px-4 py-2.5 border-b border-border">
          <p className="text-sm text-muted-foreground leading-relaxed">{businessInfo.descripcion}</p>
        </div>
      )}

      {/* Horarios */}
      <div className="px-4 py-2.5 border-b border-border">
        <div className="flex items-center gap-1.5 mb-2">
          <Clock size={13} className="text-muted-foreground" />
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Horarios</p>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {days.map((d) => (
            <div key={d.abbr} className="rounded bg-muted/50 dark:bg-muted/30 py-1 px-0.5">
              <p className="text-[10px] font-semibold text-muted-foreground">{d.abbr}</p>
              <p className="text-[11px] font-medium text-foreground truncate" title={d.hours}>{d.hours}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Preferencias del sistema */}
      <div className="px-4 py-2.5">
        <div className="flex items-center gap-1.5 mb-2">
          <Timer size={13} className="text-muted-foreground" />
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Sistema</p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
          <DataItem icon={Banknote} label="Moneda" value={CURRENCY_LABELS[businessInfo.moneda] || businessInfo.moneda || '-'} />
          <DataItem icon={Calendar} label="Formato de fecha" value={DATE_FORMAT_LABELS[businessInfo.formato_fecha] || businessInfo.formato_fecha || '-'} />
          <DataItem icon={Globe2} label="Zona horaria" value={TIMEZONE_LABELS[businessInfo.zona_horaria] || businessInfo.zona_horaria || '-'} />
          <DataItem icon={Clock} label="Cierre de caja" value={businessInfo.hora_cierre_caja || '-'} />
        </div>
      </div>
    </div>
  );
});

export default BusinessInfoCard;

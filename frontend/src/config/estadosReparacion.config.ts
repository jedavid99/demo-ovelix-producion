export interface EstadoConfig {
  label: string;
  color: string;
  bgColor: string;
  textColor: string;
  fase: string;
  orden: number;
  esFinal: boolean;
}

export const ESTADOS_CONFIG: Record<string, EstadoConfig> = {
  INGRESADO: {
    label: 'Ingresado',
    color: '#3B82F6',
    bgColor: '#EFF6FF',
    textColor: '#1E40AF',
    fase: 'Ingreso',
    orden: 1,
    esFinal: false,
  },
  EN_COLA_DIAGNOSTICO: {
    label: 'En Cola de Diagnóstico',
    color: '#60A5FA',
    bgColor: '#DBEAFE',
    textColor: '#1E3A8A',
    fase: 'Diagnóstico',
    orden: 2,
    esFinal: false,
  },
  EN_DIAGNOSTICO: {
    label: 'En Diagnóstico',
    color: '#3B82F6',
    bgColor: '#BFDBFE',
    textColor: '#1E3A8A',
    fase: 'Diagnóstico',
    orden: 3,
    esFinal: false,
  },
  PRESUPUESTADO_ESPERANDO_OK: {
    label: 'Presupuestado - Esperando OK',
    color: '#F59E0B',
    bgColor: '#FFFBEB',
    textColor: '#92400E',
    fase: 'Presupuesto',
    orden: 4,
    esFinal: false,
  },
  PRESUPUESTO_RECHAZADO: {
    label: 'Presupuesto Rechazado',
    color: '#F97316',
    bgColor: '#FFF7ED',
    textColor: '#9A3412',
    fase: 'Presupuesto',
    orden: 5,
    esFinal: false,
  },
  RESPALDO_DE_DATOS: {
    label: 'Respaldo de Datos',
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
    textColor: '#5B21B6',
    fase: 'Reparación',
    orden: 6,
    esFinal: false,
  },
  EN_REPARACION: {
    label: 'En Reparación',
    color: '#EF4444',
    bgColor: '#FEF2F2',
    textColor: '#991B1B',
    fase: 'Reparación',
    orden: 7,
    esFinal: false,
  },
  ESPERANDO_REPUESTO_LOCAL: {
    label: 'Esperando Repuesto Local',
    color: '#EAB308',
    bgColor: '#FEFCE8',
    textColor: '#854D0E',
    fase: 'Reparación',
    orden: 8,
    esFinal: false,
  },
  ESPERANDO_REPUESTO_IMPORTACION: {
    label: 'Esperando Repuesto Importación',
    color: '#CA8A04',
    bgColor: '#FEF9C3',
    textColor: '#854D0E',
    fase: 'Reparación',
    orden: 9,
    esFinal: false,
  },
  EN_PRUEBAS_CONTROL_CALIDAD: {
    label: 'En Pruebas Control Calidad',
    color: '#14B8A6',
    bgColor: '#F0FDFA',
    textColor: '#115E59',
    fase: 'Control Calidad',
    orden: 10,
    esFinal: false,
  },
  REPARADO_PENDIENTE_PAGO: {
    label: 'Reparado - Pendiente Pago',
    color: '#22C55E',
    bgColor: '#F0FDF4',
    textColor: '#166534',
    fase: 'Pago',
    orden: 11,
    esFinal: false,
  },
  LISTO_PARA_RETIRAR: {
    label: 'Listo para Retirar',
    color: '#16A34A',
    bgColor: '#DCFCE7',
    textColor: '#14532D',
    fase: 'Entrega',
    orden: 12,
    esFinal: false,
  },
  ENTREGADO_AL_CLIENTE: {
    label: 'Entregado al Cliente',
    color: '#6B7280',
    bgColor: '#F3F4F6',
    textColor: '#374151',
    fase: 'Entrega',
    orden: 13,
    esFinal: false,
  },
  IRREPARABLE_PARA_RETIRAR: {
    label: 'Irreparable - Para Retirar',
    color: '#475569',
    bgColor: '#F1F5F9',
    textColor: '#1E293B',
    fase: 'Irreparable',
    orden: 14,
    esFinal: false,
  },
  IRREPARABLE_ENTREGADO: {
    label: 'Irreparable Entregado',
    color: '#9CA3AF',
    bgColor: '#F9FAFB',
    textColor: '#4B5563',
    fase: 'Irreparable',
    orden: 15,
    esFinal: true,
  },
  EN_GARANTIA_REINGRESO: {
    label: 'En Garantía - Reingreso',
    color: '#F43F5E',
    bgColor: '#FFF1F2',
    textColor: '#9F1239',
    fase: 'Garantía',
    orden: 16,
    esFinal: false,
  },
  GARANTIA_DIAGNOSTICO: {
    label: 'Diagnóstico en Garantía',
    color: '#E11D48',
    bgColor: '#FFE4E6',
    textColor: '#9F1239',
    fase: 'Garantía',
    orden: 17,
    esFinal: false,
  },
  GARANTIA_PRESUPUESTO: {
    label: 'Presupuesto en Garantía',
    color: '#F59E0B',
    bgColor: '#FFFBEB',
    textColor: '#92400E',
    fase: 'Garantía',
    orden: 18,
    esFinal: false,
  },
  GARANTIA_REPARACION: {
    label: 'Reparación en Garantía',
    color: '#DC2626',
    bgColor: '#FEF2F2',
    textColor: '#991B1B',
    fase: 'Garantía',
    orden: 19,
    esFinal: false,
  },
  GARANTIA_ESPERA_REPUESTO: {
    label: 'Espera Repuesto Garantía',
    color: '#EAB308',
    bgColor: '#FEFCE8',
    textColor: '#854D0E',
    fase: 'Garantía',
    orden: 20,
    esFinal: false,
  },
  GARANTIA_PRUEBAS: {
    label: 'Pruebas Control Calidad Garantía',
    color: '#0D9488',
    bgColor: '#F0FDFA',
    textColor: '#115E59',
    fase: 'Garantía',
    orden: 21,
    esFinal: false,
  },
  GARANTIA_PENDIENTE_PAGO: {
    label: 'Garantía - Pendiente Pago',
    color: '#16A34A',
    bgColor: '#F0FDF4',
    textColor: '#166534',
    fase: 'Garantía',
    orden: 22,
    esFinal: false,
  },
  GARANTIA_LISTO_PARA_RETIRAR: {
    label: 'Garantía - Listo para Retirar',
    color: '#15803D',
    bgColor: '#DCFCE7',
    textColor: '#14532D',
    fase: 'Garantía',
    orden: 23,
    esFinal: false,
  },
  GARANTIA_ENTREGADO: {
    label: 'Garantía Entregado',
    color: '#CA8A04',
    bgColor: '#FEF9C3',
    textColor: '#854D0E',
    fase: 'Garantía',
    orden: 24,
    esFinal: true,
  },
  GARANTIA_IRREPARABLE: {
    label: 'Irreparable en Garantía',
    color: '#475569',
    bgColor: '#F1F5F9',
    textColor: '#1E293B',
    fase: 'Garantía',
    orden: 25,
    esFinal: true,
  },
  ABANDONADO_POR_CLIENTE: {
    label: 'Abandonado por el Cliente',
    color: '#BE123C',
    bgColor: '#FFE4E6',
    textColor: '#9F1239',
    fase: 'Cierre',
    orden: 26,
    esFinal: true,
  },
  CANCELADO_POR_CLIENTE: {
    label: 'Cancelado por el Cliente',
    color: '#9CA3AF',
    bgColor: '#F3F4F6',
    textColor: '#4B5563',
    fase: 'Cierre',
    orden: 27,
    esFinal: true,
  },
};

export const ESTADOS_LISTA = Object.values(ESTADOS_CONFIG).sort((a, b) => a.orden - b.orden);
export const ESTADOS_KEYS = Object.keys(ESTADOS_CONFIG);
export const ESTADOS_FASES = Array.from(new Set(Object.values(ESTADOS_CONFIG).map(e => e.fase))).sort();

export const getEstadoConfig = (estado: string): EstadoConfig => {
  if (!estado) {
    return {
      label: 'Desconocido',
      color: '#9CA3AF',
      bgColor: '#F3F4F6',
      textColor: '#4B5563',
      fase: 'Desconocido',
      orden: 999,
      esFinal: false,
    };
  }

  // Normalize the estado to uppercase for matching
  const normalizedEstado = estado.toUpperCase().replace(/-/g, '_');

  // Fallback for old English states during migration
  const oldStateMapping: Record<string, string> = {
    'PENDING': 'INGRESADO',
    'DIAGNOSTIC': 'EN_DIAGNOSTICO',
    'IN_PROGRESS': 'EN_REPARACION',
    'WAITING_PARTS': 'ESPERANDO_REPUESTO_LOCAL',
    'READY': 'LISTO_PARA_RETIRAR',
    'DELIVERED': 'ENTREGADO_AL_CLIENTE',
    'ENTREGADO': 'ENTREGADO_AL_CLIENTE',
    'CANCELLED': 'CANCELADO_POR_CLIENTE',
    'BUDGET_REJECTED': 'PRESUPUESTO_RECHAZADO',
    'IRREPARABLE': 'IRREPARABLE_PARA_RETIRAR',
  };

  const mappedEstado = oldStateMapping[normalizedEstado] || normalizedEstado;
  return ESTADOS_CONFIG[mappedEstado] || {
    label: estado.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    color: '#9CA3AF',
    bgColor: '#F3F4F6',
    textColor: '#4B5563',
    fase: 'Desconocido',
    orden: 999,
    esFinal: false,
  };
};

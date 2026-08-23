export const CATEGORIES = ['Teléfonos', 'PCs / Portátiles', 'Consolas', 'Accesorios'];

export const PART_OPTIONS = [
  'Pantallas LCD / OLED', 'Baterías de repuesto', 'Puertos de carga', 'Placas base',
  'Ventiladores internos', 'Módulos de cámara', 'Carcasa / Chasis',
  'Pasta térmica / Herramientas', 'Cables flex', 'Conectores',
];

export const TIPO_MERCANCIA_OPTIONS = [
  { value: 'repuestos', label: 'Repuestos / Partes' },
  { value: 'accesorios', label: 'Accesorios / Periféricos' },
  { value: 'herramientas', label: 'Herramientas / Equipamiento' },
  { value: 'consumibles', label: 'Consumibles' },
  { value: 'electronica', label: 'Electrónica general' },
  { value: 'otros', label: 'Otros' },
];

export const TERMINOS_ENVIO_OPTIONS = [
  { value: 'retiro', label: 'Retiro en local del proveedor' },
  { value: 'envio', label: 'El proveedor realiza envío' },
  { value: 'ambos', label: 'Ambas opciones' },
];

export const LEAD_TIME_OPTIONS = [
  '1-3 horas',
  '24 horas',
  '2-3 días hábiles',
  '1 semana',
  '2+ semanas (Internacional)',
];

export const FORMAS_PAGO_OPTIONS = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'transferencia', label: 'Transferencia bancaria' },
  { value: 'debito', label: 'Tarjeta de débito' },
  { value: 'credito', label: 'Tarjeta de crédito' },
  { value: 'mercadopago', label: 'Mercado Pago / MP' },
  { value: 'cuenta_corriente', label: 'Cuenta corriente' },
  { value: 'cheque', label: 'Cheque' },
];

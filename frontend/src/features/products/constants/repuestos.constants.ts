import { Smartphone, Monitor, Gamepad, Cable, Wrench } from 'lucide-react';
import type { ElementType } from 'react';

// ──────────────────────────────────────────────────
// 1. TIPO DE PRODUCTO
// ──────────────────────────────────────────────────
export interface TipoProducto {
  id: string;
  label: string;
  description: string;
}

export const TIPOS_PRODUCTO: TipoProducto[] = [
  { id: 'repuesto', label: 'Repuesto', description: 'Pieza para reparar equipos' },
  { id: 'mercancia', label: 'Mercancía', description: 'Producto para venta directa' },
  { id: 'equipo', label: 'Equipo', description: 'Dispositivo completo (nuevo/usado)' },
];

// ──────────────────────────────────────────────────
// 2. CATEGORÍA POR DISPOSITIVO (Íconos)
// ──────────────────────────────────────────────────
export interface CategoriaDispositivo {
  id: string;
  label: string;
  icon: ElementType;
  color: string;
  bgColor: string;
  subcategorias: string[];
}

export const CATEGORIAS_DISPOSITIVO: CategoriaDispositivo[] = [
  {
    id: 'smartphones',
    label: 'Smartphones / Celulares',
    icon: Smartphone,
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-950/40',
    subcategorias: ['Pantallas / Módulos', 'Baterías', 'Placas / Flexes', 'Componentes Electrónicos', 'Cámaras', 'Carcasas / Botones'],
  },
  {
    id: 'tablets',
    label: 'Tablets',
    icon: Smartphone,
    color: 'text-cyan-600 dark:text-cyan-400',
    bgColor: 'bg-cyan-50 dark:bg-cyan-950/40',
    subcategorias: ['Pantallas / Módulos', 'Baterías', 'Placas / Flexes', 'Componentes Electrónicos', 'Cámaras', 'Carcasas / Botones'],
  },
  {
    id: 'pc-notebooks',
    label: 'PC / Notebooks',
    icon: Monitor,
    color: 'text-indigo-600 dark:text-indigo-400',
    bgColor: 'bg-indigo-50 dark:bg-indigo-950/40',
    subcategorias: ['Almacenamiento', 'Memoria RAM', 'Placas Madre', 'Fuentes de Alimentación', 'Pantallas', 'Teclados / Periféricos', 'Coolers'],
  },
  {
    id: 'consolas',
    label: 'Consolas / Joysticks',
    icon: Gamepad,
    color: 'text-purple-600 dark:text-purple-400',
    bgColor: 'bg-purple-50 dark:bg-purple-950/40',
    subcategorias: ['Joysticks / Mandos', 'Láseres', 'Fuentes Internas', 'Placas Madre', 'Conectores HDMI'],
  },
  {
    id: 'accesorios',
    label: 'Accesorios Universales',
    icon: Cable,
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-950/40',
    subcategorias: ['Cables de Datos', 'Cargadores de Pared', 'Adaptadores', 'Fuentes Universales', 'Herramientas', 'Consumibles'],
  },
];

// ──────────────────────────────────────────────────
// Lookup maps
// ──────────────────────────────────────────────────
export const TIPO_PRODUCTO_MAP: Record<string, TipoProducto> = Object.fromEntries(
  TIPOS_PRODUCTO.map(t => [t.id, t])
);

export const CAT_DISPOSITIVO_MAP: Record<string, CategoriaDispositivo> = Object.fromEntries(
  CATEGORIAS_DISPOSITIVO.map(c => [c.id, c])
);

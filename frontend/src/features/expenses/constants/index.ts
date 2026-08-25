export const CATEGORY_LABELS: Record<string, string> = {
  repuestos: 'Repuestos',
  servicios: 'Servicios',
  alquiler: 'Alquiler',
  salarios: 'Salarios',
  marketing: 'Marketing',
  impuestos: 'Impuestos',
  transporte: 'Transporte',
  otros: 'Otros',
};

export function getCategoryLabel(cat: string): string {
  return CATEGORY_LABELS[cat] || cat;
}

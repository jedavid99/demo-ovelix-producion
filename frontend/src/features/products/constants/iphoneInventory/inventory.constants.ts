import type { IPhoneFormData, Accesorio } from '../../types/iphoneInventory/inventory.types';

export interface ColorOption {
  name: string
  value: string
  hex: string
}

export interface ModelSpec {
  storage: string[]
  colors: ColorOption[]
}

const T: ColorOption[] = [
  { name: 'Gris Espacial', value: 'Gris Espacial', hex: '#3C3C3C' },
  { name: 'Plata', value: 'Plata', hex: '#E3E4E0' },
  { name: 'Dorado', value: 'Dorado', hex: '#F5E6D0' },
]
const XR: ColorOption[] = [
  { name: 'Negro', value: 'Negro', hex: '#3C3C3C' },
  { name: 'Blanco', value: 'Blanco', hex: '#F5F5F0' },
  { name: 'Azul', value: 'Azul', hex: '#B3D4DB' },
  { name: 'Amarillo', value: 'Amarillo', hex: '#F5E56C' },
  { name: 'Coral', value: 'Coral', hex: '#E87C5A' },
  { name: '(PRODUCT)RED', value: '(PRODUCT)RED', hex: '#FF2D2D' },
]
const XS: ColorOption[] = [
  { name: 'Gris Espacial', value: 'Gris Espacial', hex: '#3C3C3C' },
  { name: 'Plata', value: 'Plata', hex: '#E3E4E0' },
  { name: 'Dorado', value: 'Dorado', hex: '#F5E6D0' },
]
const ELEVEN: ColorOption[] = [
  { name: 'Negro', value: 'Negro', hex: '#3C3C3C' },
  { name: 'Blanco', value: 'Blanco', hex: '#F5F5F0' },
  { name: 'Amarillo', value: 'Amarillo', hex: '#F5E56C' },
  { name: 'Verde', value: 'Verde', hex: '#A8D86E' },
  { name: 'Púrpura', value: 'Púrpura', hex: '#C4A2D2' },
  { name: '(PRODUCT)RED', value: '(PRODUCT)RED', hex: '#FF2D2D' },
]
const ELEVEN_PRO: ColorOption[] = [
  { name: 'Verde Medianoche', value: 'Verde Medianoche', hex: '#2E4A3E' },
  { name: 'Gris Espacial', value: 'Gris Espacial', hex: '#3C3C3C' },
  { name: 'Plata', value: 'Plata', hex: '#E3E4E0' },
  { name: 'Dorado', value: 'Dorado', hex: '#F5E6D0' },
]
const TWELVE_MINI: ColorOption[] = [
  { name: 'Negro', value: 'Negro', hex: '#3C3C3C' },
  { name: 'Blanco', value: 'Blanco', hex: '#F5F5F0' },
  { name: 'Azul', value: 'Azul', hex: '#4A7C9B' },
  { name: 'Verde', value: 'Verde', hex: '#A4C67B' },
  { name: 'Púrpura', value: 'Púrpura', hex: '#C4A2D2' },
  { name: '(PRODUCT)RED', value: '(PRODUCT)RED', hex: '#FF2D2D' },
]
const TWELVE_PRO: ColorOption[] = [
  { name: 'Azul Pacífico', value: 'Azul Pacífico', hex: '#3D5A80' },
  { name: 'Grafito', value: 'Grafito', hex: '#3C3C3C' },
  { name: 'Plata', value: 'Plata', hex: '#E3E4E0' },
  { name: 'Dorado', value: 'Dorado', hex: '#F5E6D0' },
]
const THIRTEEN: ColorOption[] = [
  { name: 'Blanco Estelar', value: 'Blanco Estelar', hex: '#F5F5F0' },
  { name: 'Negro Medianoche', value: 'Negro Medianoche', hex: '#2C2C2E' },
  { name: 'Azul', value: 'Azul', hex: '#7BAFD4' },
  { name: 'Rosa', value: 'Rosa', hex: '#F2C6C6' },
  { name: 'Verde', value: 'Verde', hex: '#A8D86E' },
  { name: '(PRODUCT)RED', value: '(PRODUCT)RED', hex: '#FF2D2D' },
]
const THIRTEEN_PRO: ColorOption[] = [
  { name: 'Azul Sierra', value: 'Azul Sierra', hex: '#8EAFC0' },
  { name: 'Grafito', value: 'Grafito', hex: '#3C3C3C' },
  { name: 'Plata', value: 'Plata', hex: '#E3E4E0' },
  { name: 'Dorado', value: 'Dorado', hex: '#F5E6D0' },
  { name: 'Verde Alpino', value: 'Verde Alpino', hex: '#6B8E6B' },
]
const SE3: ColorOption[] = [
  { name: 'Negro Medianoche', value: 'Negro Medianoche', hex: '#2C2C2E' },
  { name: 'Blanco Estelar', value: 'Blanco Estelar', hex: '#F5F5F0' },
  { name: '(PRODUCT)RED', value: '(PRODUCT)RED', hex: '#FF2D2D' },
]
const FOURTEEN: ColorOption[] = [
  { name: 'Negro Medianoche', value: 'Negro Medianoche', hex: '#2C2C2E' },
  { name: 'Blanco Estelar', value: 'Blanco Estelar', hex: '#F5F5F0' },
  { name: 'Azul', value: 'Azul', hex: '#7BAFD4' },
  { name: 'Púrpura', value: 'Púrpura', hex: '#C4A2D2' },
  { name: 'Amarillo', value: 'Amarillo', hex: '#F5E56C' },
  { name: '(PRODUCT)RED', value: '(PRODUCT)RED', hex: '#FF2D2D' },
]
const FOURTEEN_PRO: ColorOption[] = [
  { name: 'Púrpura Profundo', value: 'Púrpura Profundo', hex: '#4A3B5E' },
  { name: 'Gris Espacial', value: 'Gris Espacial', hex: '#3C3C3C' },
  { name: 'Plata', value: 'Plata', hex: '#E3E4E0' },
  { name: 'Dorado', value: 'Dorado', hex: '#F5E6D0' },
]
const FIFTEEN: ColorOption[] = [
  { name: 'Negro', value: 'Negro', hex: '#3C3C3C' },
  { name: 'Azul', value: 'Azul', hex: '#7BAFD4' },
  { name: 'Verde', value: 'Verde', hex: '#A8D86E' },
  { name: 'Amarillo', value: 'Amarillo', hex: '#F5E56C' },
  { name: 'Rosa', value: 'Rosa', hex: '#F2C6C6' },
]
const FIFTEEN_PRO: ColorOption[] = [
  { name: 'Titanium Negro', value: 'Titanium Negro', hex: '#3C3C3C' },
  { name: 'Titanium Blanco', value: 'Titanium Blanco', hex: '#E8E8E4' },
  { name: 'Titanium Azul', value: 'Titanium Azul', hex: '#4A6580' },
  { name: 'Titanium Natural', value: 'Titanium Natural', hex: '#C4B6A0' },
]
const SIXTEEN: ColorOption[] = [
  { name: 'Negro', value: 'Negro', hex: '#3C3C3C' },
  { name: 'Blanco', value: 'Blanco', hex: '#F5F5F0' },
  { name: 'Verde', value: 'Verde', hex: '#A8D86E' },
  { name: 'Rosa', value: 'Rosa', hex: '#F2C6C6' },
  { name: 'Ultramar', value: 'Ultramar', hex: '#3B5998' },
]
const SIXTEEN_PRO: ColorOption[] = [
  { name: 'Titanium Desierto', value: 'Titanium Desierto', hex: '#C4A882' },
  { name: 'Titanium Natural', value: 'Titanium Natural', hex: '#C4B6A0' },
  { name: 'Titanium Blanco', value: 'Titanium Blanco', hex: '#E8E8E4' },
  { name: 'Titanium Negro', value: 'Titanium Negro', hex: '#3C3C3C' },
]
const SIXTEEN_E: ColorOption[] = [
  { name: 'Negro', value: 'Negro', hex: '#3C3C3C' },
  { name: 'Blanco', value: 'Blanco', hex: '#F5F5F0' },
]
const SEVENTEEN: ColorOption[] = [
  { name: 'Azul Cielo', value: 'Azul Cielo', hex: '#87CEEB' },
  { name: 'Blanco Nube', value: 'Blanco Nube', hex: '#F0F0F0' },
  { name: 'Verde Bosque', value: 'Verde Bosque', hex: '#2E8B57' },
  { name: 'Rosa', value: 'Rosa', hex: '#F2C6C6' },
  { name: 'Negro', value: 'Negro', hex: '#3C3C3C' },
]
const SEVENTEEN_AIR: ColorOption[] = [
  { name: 'Azul Cielo', value: 'Azul Cielo', hex: '#87CEEB' },
  { name: 'Dorado Claro', value: 'Dorado Claro', hex: '#F5DEB3' },
  { name: 'Blanco Nube', value: 'Blanco Nube', hex: '#F0F0F0' },
  { name: 'Negro Espacial', value: 'Negro Espacial', hex: '#2C2C2E' },
]
const SEVENTEEN_PRO: ColorOption[] = [
  { name: 'Naranja Cósmico', value: 'Naranja Cósmico', hex: '#FF6B35' },
  { name: 'Azul Oscuro', value: 'Azul Oscuro', hex: '#1B3A5C' },
  { name: 'Plata', value: 'Plata', hex: '#E3E4E0' },
]

export const MODEL_SPECS: Record<string, ModelSpec> = {
  'iPhone 8':           { storage: ['64 GB', '128 GB', '256 GB'], colors: T },
  'iPhone 8 Plus':      { storage: ['64 GB', '128 GB', '256 GB'], colors: T },
  'iPhone X':           { storage: ['64 GB', '256 GB'], colors: T },
  'iPhone XR':          { storage: ['64 GB', '128 GB'], colors: XR },
  'iPhone XS':          { storage: ['64 GB', '256 GB', '512 GB'], colors: XS },
  'iPhone XS Max':      { storage: ['64 GB', '256 GB', '512 GB'], colors: XS },
  'iPhone 11':          { storage: ['64 GB', '128 GB', '256 GB'], colors: ELEVEN },
  'iPhone 11 Pro':      { storage: ['64 GB', '256 GB', '512 GB'], colors: ELEVEN_PRO },
  'iPhone 11 Pro Max':  { storage: ['64 GB', '256 GB', '512 GB'], colors: ELEVEN_PRO },
  'iPhone SE (2.ª gen.)': { storage: ['64 GB', '128 GB', '256 GB'], colors: XR.filter(c => ['Negro','Blanco','(PRODUCT)RED'].includes(c.value)) },
  'iPhone 12 mini':     { storage: ['64 GB', '128 GB', '256 GB'], colors: TWELVE_MINI },
  'iPhone 12':          { storage: ['64 GB', '128 GB', '256 GB'], colors: TWELVE_MINI },
  'iPhone 12 Pro':      { storage: ['128 GB', '256 GB', '512 GB'], colors: TWELVE_PRO },
  'iPhone 12 Pro Max':  { storage: ['128 GB', '256 GB', '512 GB'], colors: TWELVE_PRO },
  'iPhone 13 mini':     { storage: ['128 GB', '256 GB', '512 GB'], colors: THIRTEEN },
  'iPhone 13':          { storage: ['128 GB', '256 GB', '512 GB'], colors: THIRTEEN },
  'iPhone 13 Pro':      { storage: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: THIRTEEN_PRO },
  'iPhone 13 Pro Max':  { storage: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: THIRTEEN_PRO },
  'iPhone SE (3.ª gen.)': { storage: ['64 GB', '128 GB', '256 GB'], colors: SE3 },
  'iPhone 14':          { storage: ['128 GB', '256 GB', '512 GB'], colors: FOURTEEN },
  'iPhone 14 Plus':     { storage: ['128 GB', '256 GB', '512 GB'], colors: FOURTEEN },
  'iPhone 14 Pro':      { storage: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: FOURTEEN_PRO },
  'iPhone 14 Pro Max':  { storage: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: FOURTEEN_PRO },
  'iPhone 15':          { storage: ['128 GB', '256 GB', '512 GB'], colors: FIFTEEN },
  'iPhone 15 Plus':     { storage: ['128 GB', '256 GB', '512 GB'], colors: FIFTEEN },
  'iPhone 15 Pro':      { storage: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: FIFTEEN_PRO },
  'iPhone 15 Pro Max':  { storage: ['256 GB', '512 GB', '1 TB'], colors: FIFTEEN_PRO },
  'iPhone 16':          { storage: ['128 GB', '256 GB', '512 GB'], colors: SIXTEEN },
  'iPhone 16 Plus':     { storage: ['128 GB', '256 GB', '512 GB'], colors: SIXTEEN },
  'iPhone 16 Pro':      { storage: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: SIXTEEN_PRO },
  'iPhone 16 Pro Max':  { storage: ['256 GB', '512 GB', '1 TB'], colors: SIXTEEN_PRO },
  'iPhone 16e':         { storage: ['128 GB', '256 GB', '512 GB'], colors: SIXTEEN_E },
  'iPhone 17':          { storage: ['128 GB', '256 GB', '512 GB'], colors: SEVENTEEN },
  'iPhone 17 Air':      { storage: ['128 GB', '256 GB', '512 GB'], colors: SEVENTEEN_AIR },
  'iPhone 17 Pro':      { storage: ['256 GB', '512 GB', '1 TB'], colors: SEVENTEEN_PRO },
  'iPhone 17 Pro Max':  { storage: ['256 GB', '512 GB', '1 TB'], colors: SEVENTEEN_PRO },
}

export const MODELS = Object.keys(MODEL_SPECS)

export function getModelSpecs(model: string): ModelSpec | undefined {
  return MODEL_SPECS[model]
}

export const SUPPLIERS = ['Apple Inc. Official', 'Tech Distribution Co.', 'Global Wholesale'];

export const INITIAL_FORM_DATA: IPhoneFormData = {
  model: 'iPhone 16',
  storage: '256 GB',
  color: 'Negro',
  condition: 'New',
  imei1: '',
  imei2: '',
  serialNumber: '',
  partNumber: '',
  proveedor_id: '',
  supplier: 'Apple Inc. Official',
  purchaseDate: new Date().toISOString().split('T')[0],
  purchaseCost: '',
  retailPrice: '',
  taxRate: '20',
  categoria: 'iphones',
  stock_actual: '1',
  por_encargo: false,
  accesorios: [],
};

export const validateInventory = (formData: IPhoneFormData): Record<string, string> => {
  const newErrors: Record<string, string> = {};
  if (!formData.model) newErrors.model = 'Selecciona un modelo';
  if (!formData.storage) newErrors.storage = 'Selecciona capacidad';
  if (!formData.imei1 || formData.imei1.length < 14) newErrors.imei1 = 'IMEI inválido (15 dígitos)';
  if (!formData.serialNumber) newErrors.serialNumber = 'Número de serie requerido';
  if (!formData.purchaseCost || parseFloat(formData.purchaseCost) <= 0) newErrors.purchaseCost = 'Costo de compra inválido';
  return newErrors;
};

export const calcMargin = (retailPrice: string, purchaseCost: string) => {
  if (!retailPrice || !purchaseCost) return '0.0';
  const cost = parseFloat(purchaseCost) || 0;
  const price = parseFloat(retailPrice) || 0;
  if (cost <= 0) return '0.0';
  return (((price - cost) / cost) * 100).toFixed(1);
};

export const calcProfit = (retailPrice: string, purchaseCost: string) => {
  if (!retailPrice || !purchaseCost) return '0.00';
  return (parseFloat(retailPrice) - parseFloat(purchaseCost)).toFixed(2);
};

export const calcSalePrice = (purchaseCost: string, profitPct: string, accesorios: Accesorio[]): string => {
  const cost = parseFloat(purchaseCost) || 0;
  const pct = parseFloat(profitPct) || 0;
  const accTotal = accesorios.reduce((sum, a) => sum + (parseFloat(a.precio) || 0), 0);
  const base = cost + (cost * pct / 100);
  return (base + accTotal).toFixed(2);
};

export const calcAccesoriosTotal = (accesorios: Accesorio[]): number => {
  return accesorios.reduce((sum, a) => sum + (parseFloat(a.precio) || 0), 0);
};

import api from '@/services/api';

export interface BusinessInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
  cuit: string;
  logoUrl: string;
  logoDataUrl: string;
  primaryColor: string;
  warrantyMonths: string;
  warrantyTerms: string;
  showWatermark: boolean;
}

const DEFAULT_INFO: BusinessInfo = {
  name: 'TechFix Reparaciones',
  address: 'Av. Corrientes 1234, CABA, Argentina',
  phone: '+54 11 4321-1234',
  email: 'info@techfix.com',
  cuit: '20-12345678-9',
  logoUrl: '',
  logoDataUrl: '',
  primaryColor: '#003fb1',
  warrantyMonths: '',
  warrantyTerms: '',
  showWatermark: false,
};

let cachedInfo: BusinessInfo | null = null;
let cacheExpiresAt = 0;
const CACHE_TTL = 60_000; // 60s

export async function loadBusinessInfo(forceRefresh = false): Promise<BusinessInfo> {
  if (cachedInfo && !forceRefresh && Date.now() < cacheExpiresAt) return cachedInfo;
  try {
    const res = await api.get('/business-info');
    const info = res.data?.data || res.data;
    const pdfCfg = info?.pdf_config || {};
    cachedInfo = {
      name: pdfCfg.companyName || info?.nombre_negocio || DEFAULT_INFO.name,
      address: pdfCfg.companyAddress || info?.direccion || DEFAULT_INFO.address,
      phone: pdfCfg.companyPhone || info?.telefono || DEFAULT_INFO.phone,
      email: pdfCfg.companyEmail || info?.email || DEFAULT_INFO.email,
      cuit: info?.cuit || DEFAULT_INFO.cuit,
      logoUrl: pdfCfg.companyLogo || info?.logo_url || DEFAULT_INFO.logoUrl,
      logoDataUrl: info?.logoDataUrl || '',
      primaryColor: pdfCfg.primaryColor || DEFAULT_INFO.primaryColor,
      warrantyMonths: pdfCfg.warrantyMonths || DEFAULT_INFO.warrantyMonths,
      warrantyTerms: pdfCfg.warrantyTerms || DEFAULT_INFO.warrantyTerms,
      showWatermark: pdfCfg.showWatermark ?? false,
    };
    cacheExpiresAt = Date.now() + CACHE_TTL;
    if (!cachedInfo.logoUrl) {
      console.warn('[loadBusinessInfo] logoUrl vacío. pdfCfg:', pdfCfg, 'info.logo_url:', info?.logo_url);
    } else {
      console.log('[loadBusinessInfo] logoUrl:', cachedInfo.logoUrl.substring(0, 80));
    }
  } catch (e) {
    console.warn('[loadBusinessInfo] error:', e);
    cachedInfo = { ...DEFAULT_INFO };
    cacheExpiresAt = Date.now() + 10_000;
  }
  return cachedInfo;
}

export function clearBusinessInfoCache() {
  cachedInfo = null;
  cacheExpiresAt = 0;
}

export function loadBusinessName(): string {
  return cachedInfo?.name || 'TechFix';
}

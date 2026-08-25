import api from '@/services/api';

export interface BusinessInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
  cuit: string;
  logoUrl: string;
  primaryColor: string;
  warrantyMonths: string;
  warrantyTerms: string;
}

const DEFAULT_INFO: BusinessInfo = {
  name: 'TechFix Reparaciones',
  address: 'Av. Corrientes 1234, CABA, Argentina',
  phone: '+54 11 4321-1234',
  email: 'info@techfix.com',
  cuit: '20-12345678-9',
  logoUrl: '',
  primaryColor: '#003fb1',
  warrantyMonths: '',
  warrantyTerms: '',
};

let cachedInfo: BusinessInfo | null = null;

export async function loadBusinessInfo(): Promise<BusinessInfo> {
  if (cachedInfo) return cachedInfo;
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
      logoUrl: info?.logo_url || DEFAULT_INFO.logoUrl,
      primaryColor: pdfCfg.primaryColor || DEFAULT_INFO.primaryColor,
      warrantyMonths: pdfCfg.warrantyMonths || DEFAULT_INFO.warrantyMonths,
      warrantyTerms: pdfCfg.warrantyTerms || DEFAULT_INFO.warrantyTerms,
    };
  } catch {
    cachedInfo = { ...DEFAULT_INFO };
  }
  return cachedInfo;
}

export function clearBusinessInfoCache() {
  cachedInfo = null;
}

export function loadBusinessName(): string {
  return cachedInfo?.name || 'TechFix';
}

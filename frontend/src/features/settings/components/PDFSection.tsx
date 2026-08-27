import React from 'react';
import PDFConfig from '../pages/pdfConfig/PDFConfigPage';
import type { BusinessInfo } from '@/types/businessInfo.types';

export const PDFSection: React.FC<{ businessInfo?: BusinessInfo | null }> = ({ businessInfo }) => {
  return <PDFConfig businessInfo={businessInfo} />;
};
export default PDFSection;

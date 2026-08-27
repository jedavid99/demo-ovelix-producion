import React from 'react';
import { useSettings } from '../hooks/useSettings';
import PDFConfig from '../PDFConfig';
import { EmptyState } from '@/shared/components/async/EmptyState';
import { LoadingState } from '@/shared/components/async/LoadingState';

export const PDFSection: React.FC = () => {
  const { section, sectionLoading } = useSettings();

  if (sectionLoading) {
    return <LoadingState label="Cargando configuración PDF..." />;
  }

  return <PDFConfig />;
};
export default PDFSection;

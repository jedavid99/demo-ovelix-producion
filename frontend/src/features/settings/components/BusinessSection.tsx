import React, { memo } from 'react';
import { RefreshCw, Building2 } from 'lucide-react';
import { BusinessInfoCard } from '@/features/business/BusinessInfoCard';
import { BusinessInfoForm } from '@/features/business/BusinessInfoForm';
import { LoadingState } from '@/shared/components/async/LoadingState';
import { EmptyState } from '@/shared/components/async/EmptyState';
import { Button } from '@/shared/components/ui/button';

interface BusinessSectionProps {
  loading: boolean;
  error: string | null;
  businessInfo: any;
  isEditingBusiness: boolean;
  setIsEditingBusiness: (v: boolean) => void;
  mutationLoading: boolean;
  handleBusinessEdit: (data: any) => void;
}

export const BusinessSection: React.FC<BusinessSectionProps> = memo(function BusinessSection({
  loading, error, businessInfo, isEditingBusiness, setIsEditingBusiness,
  mutationLoading, handleBusinessEdit,
}) {
  const renderBusinessInfo = () => {
    if (loading) {
      return <LoadingState label="Cargando información de la empresa..." />;
    }
    if (error) {
      return (
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="font-semibold text-sm">Tenemos un problemita para cargar los datos</p>
          <p className="mt-1 text-xs text-muted-foreground">{error || 'Intentá de nuevo más tarde'}</p>
          <Button
            onClick={() => window.location.reload()}
            className="mt-2 flex shrink-0 items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary/20"
          >
            <RefreshCw size={14} /> Reintentar
          </Button>
        </div>
      );
    }
    if (businessInfo) {
      return isEditingBusiness ? (
        <BusinessInfoForm businessInfo={businessInfo} onSubmit={handleBusinessEdit} onCancel={() => setIsEditingBusiness(false)} loading={mutationLoading} />
      ) : (
        <BusinessInfoCard businessInfo={businessInfo} onEdit={() => setIsEditingBusiness(true)} />
      );
    }
    return (
      <EmptyState
        icon={Building2}
        title="Primera vez aquí?"
        description="Completá tus datos de negocio para personalizar tus órdenes de servicio."
        className="pt-8"
      />
    );
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-center gap-3">
        <div className="size-9 shrink-0 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
          <Building2 size={18} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Perfil del negocio</h2>
          <p className="text-sm text-muted-foreground">Datos de tu negocio, logo, horarios y contacto.</p>
        </div>
      </div>

      {renderBusinessInfo()}
    </div>
  );
});
export default BusinessSection;

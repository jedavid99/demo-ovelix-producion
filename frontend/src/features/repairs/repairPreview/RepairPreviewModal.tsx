import { useRef, useState, useEffect } from 'react';
import { Eye, X, Printer } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { useRepairPreview } from './hooks/useRepairPreview';
import { LoadingState } from '@/shared/components/async/LoadingState';
import { toast } from '@/shared/components/ui/use-toast';
import ServiceOrderPreview from '../../settings/serviceOrderPreview/ServiceOrderPreview';
import type { RepairPreviewModalProps } from './types';
import type { ServiceOrderData } from '../../settings/types/pdfConfig/pdfConfig.types';
import api from '@/services/api';

export default function RepairPreviewModal({ isOpen, onClose, repairId }: RepairPreviewModalProps) {
  const {
    loading, repairData, formatDate, formatCurrency,
  } = useRepairPreview(repairId, isOpen);

  const contentRef = useRef<HTMLDivElement>(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [companyData, setCompanyData] = useState<Partial<ServiceOrderData>>({});

  useEffect(() => {
    if (!isOpen) return;
    api.get('/business-info')
      .then((res) => {
        const info = res.data?.data || res.data;
        const pdfCfg = info?.pdf_config || {};
        setCompanyData({
          companyName: pdfCfg.companyName || info?.nombre_negocio || '',
          companyAddress: pdfCfg.companyAddress || info?.direccion || '',
          companyPhone: pdfCfg.companyPhone || info?.telefono || '',
          companyEmail: pdfCfg.companyEmail || info?.email || '',
          showWatermark: pdfCfg.showWatermark ?? false,
          watermarkUrl: pdfCfg.watermarkUrl || '',
          warrantyMonths: pdfCfg.warrantyMonths || '',
          warrantyTerms: pdfCfg.warrantyTerms || '',
        });
      })
      .catch(() => {});
  }, [isOpen]);

  const handlePrintPDF = async () => {
    if (!contentRef.current) return;
    setGeneratingPdf(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { default: jsPDF } = await import('jspdf');

      const el = contentRef.current;
      const canvas = await html2canvas(el, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth: el.scrollWidth,
        windowHeight: el.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const usableWidth = pdfWidth;
      const ratio = usableWidth / canvas.width;
      const totalHeight = canvas.height * ratio;

      if (totalHeight <= pdfHeight) {
        pdf.addImage(imgData, 'JPEG', 0, 0, usableWidth, totalHeight);
      } else {
        let yOffset = 0;
        const pageContentHeight = pdfHeight / ratio;
        while (yOffset < canvas.height) {
          if (yOffset > 0) pdf.addPage();
          const sliceHeight = Math.min(pageContentHeight, canvas.height - yOffset);
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = canvas.width;
          sliceCanvas.height = sliceHeight;
          const ctx = sliceCanvas.getContext('2d')!;
          ctx.drawImage(canvas, 0, yOffset, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);
          const sliceData = sliceCanvas.toDataURL('image/jpeg', 0.95);
          pdf.addImage(sliceData, 'JPEG', 0, 0, usableWidth, sliceHeight * ratio);
          yOffset += sliceHeight;
        }
      }

      const fileName = repairData?.numero_reparacion
        ? `orden-${repairData.numero_reparacion}.pdf`
        : 'orden-servicio.pdf';
      pdf.save(fileName);
      toast({ title: 'PDF generado', description: `Se descargó ${fileName}` });
    } catch {
      toast({ title: 'Error', description: 'No se pudo generar el PDF', variant: 'destructive' });
    } finally {
      setGeneratingPdf(false);
    }
  };

  const mapRepairToOrderData = (): ServiceOrderData => {
    const r = repairData as any;
    return {
      companyName: companyData.companyName || '',
      companyAddress: companyData.companyAddress || '',
      companyPhone: companyData.companyPhone || '',
      companyEmail: companyData.companyEmail || '',
      orderNumber: r.numero_reparacion || r.id || '',
      orderDate: formatDate(r.fecha_ingreso),
      clientName: r.cliente?.nombre_completo || '',
      clientPhone: r.cliente?.telefono || '',
      clientEmail: r.cliente?.email || '',
      clientAddress: '',
      clientId: r.cliente?.id || '',
      deviceModel: [r.dispositivo, r.marca, r.modelo].filter(Boolean).join(' ') || '',
      deviceImei: r.numero_serie || '',
      deviceSerial: r.numero_serie || '',
      deviceColor: r.color || '',
      deviceStorage: r.almacenamiento || '',
      deviceDescription: r.descripcion_dispositivo || '',
      repairDescription: r.problema_reportado || '',
      repairDiagnostic: r.diagnostico || '',
      laborCost: r.mano_obra?.toString() || '',
      partsCost: r.repuestos_total?.toString() || '',
      totalPrice: r.total_reparacion?.toString() || '',
      warrantyMonths: companyData.warrantyMonths || r.garantia_meses?.toString() || '',
      warrantyTerms: companyData.warrantyTerms || '',
      securityType: 'none',
      securityPin: '',
      securityPattern: '',
      securityNotes: '',
      technicianName: '',
      technicianNotes: r.notas || '',
      estimatedTime: '',
      showHeader: true,
      showFooter: true,
      headerText: '',
      footerText: '',
      fontSize: 11,
      margin: 6,
      showClientSection: true,
      showTechnicianSection: true,
      showSecurityInfo: false,
      showWarrantyTerms: true,
      showSignatures: true,
      showWatermark: companyData.showWatermark ?? false,
      watermarkUrl: companyData.watermarkUrl || '',
    };
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border/60">
          <DialogTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-base font-semibold">
              <Eye className="h-4 w-4 text-muted-foreground" />
              Detalle de Reparación
            </span>
            <button
              onClick={onClose}
              className="rounded-md p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Cerrar"
            >
              <X className="h-4 w-4" />
            </button>
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="p-12"><LoadingState /></div>
        ) : repairData && (
          <>
            <div ref={contentRef}>
              <ServiceOrderPreview data={mapRepairToOrderData()} />
            </div>

            <div className="px-6 py-4 flex items-center justify-between border-t border-border/60">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrintPDF}
                disabled={generatingPdf}
              >
                <Printer className="h-4 w-4 mr-2" />
                {generatingPdf ? 'Generando...' : 'Descargar PDF'}
              </Button>
              <Button variant="outline" size="sm" onClick={onClose}>
                Cerrar
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

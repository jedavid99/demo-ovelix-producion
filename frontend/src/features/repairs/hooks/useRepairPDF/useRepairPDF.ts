import { repairApi } from '../../services/repairApi';
import { toast } from '@/shared/components/ui/use-toast';
import { generateServiceOrderPDF } from './serviceOrderPDF';
import { generateThermalLabelPDF } from './thermalLabelPDF';

export function useRepairPDF(closeDropdown: () => void) {
  const navigateToPDF = async (repairId: string) => {
    closeDropdown();

    try {
      const orderData = await repairApi.getRepairById(repairId);

      if (!orderData) {
        toast({ title: 'Error', description: 'No se pudieron obtener los datos de la reparaci\u00F3n', variant: 'destructive' });
        return;
      }

      const pdf = await generateServiceOrderPDF(orderData);
      const orderNumber = orderData.numero_reparacion || orderData.id;
      pdf.save(`orden-${String(orderNumber).replace(/[^a-zA-Z0-9-]/g, '')}.pdf`);
    } catch (error: any) {
      console.error('Error al generar el PDF:', error);
      toast({ title: 'Error', description: 'No se pudo generar el PDF', variant: 'destructive' });
    }
  };

  const navigateToThermalPrint = async (repairId: string) => {
    closeDropdown();

    try {
      const orderData = await repairApi.getRepairById(repairId);

      if (!orderData) {
        toast({ title: 'Error', description: 'No se pudieron obtener los datos de la reparaci\u00F3n', variant: 'destructive' });
        return;
      }

      const pdf = await generateThermalLabelPDF(orderData);
      const orderNumber = orderData.numero_reparacion || orderData.id;
      pdf.save(`etiqueta-${String(orderNumber).replace(/[^a-zA-Z0-9-]/g, '')}.pdf`);
      toast({ title: 'Etiqueta generada', description: 'Lista para imprimir (compatible con impresoras t\u00E9rmicas)' });
    } catch (error: any) {
      console.error('Error al generar etiqueta:', error);
      toast({ title: 'Error', description: 'No se pudo generar la etiqueta t\u00E9rmica', variant: 'destructive' });
    }
  };

  return { navigateToPDF, navigateToThermalPrint };
}

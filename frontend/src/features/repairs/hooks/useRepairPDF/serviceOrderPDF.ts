import jsPDF from 'jspdf';
import { loadBusinessInfo } from './pdfConfig';

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.substring(0, 2), 16), parseInt(h.substring(2, 4), 16), parseInt(h.substring(4, 6), 16)];
}

export async function generateServiceOrderPDF(orderData: any): Promise<jsPDF> {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;

  const biz = await loadBusinessInfo();
  const [pr, pg, pb] = hexToRgb(biz.primaryColor);
  const textColor: [number, number, number] = [25, 28, 29];
  const grayColor: [number, number, number] = [67, 70, 84];
  const mutedColor: [number, number, number] = [85, 95, 109];

  const total = typeof orderData.total_reparacion === 'number'
    ? orderData.total_reparacion.toFixed(2)
    : (orderData.total_reparacion || '0.00');

  const orderNumber = orderData.numero_reparacion || orderData.id;
  const clientName = orderData.cliente_nombre || orderData.cliente?.nombre_completo || '—';
  const clientPhone = orderData.cliente_telefono || orderData.cliente?.telefono || '—';
  const clientDni = orderData.cliente_dni || orderData.cliente?.dni || '—';
  const deviceName = `${orderData.marca || ''} ${orderData.modelo || ''}`.trim() || orderData.dispositivo || '—';
  const imei = orderData.imei || 'SIN IMEI ';
  const problemDesc = orderData.problema_reportado || 'No especificado';
  const statusText = orderData.estado || 'INGRESADO';
  const techName = orderData.tecnico_nombre
    || (orderData.tecnico_asignado ? `${orderData.tecnico_asignado.apellido || ''} ${orderData.tecnico_asignado.nombre || ''}`.trim() : '');

  let y = margin;

  // ═══ HEADER CON LOGO ═══
  // Intentar cargar el logo
  let logoLoaded = false;
  
  if (biz.logoUrl) {
    try {
      // Intentar diferentes formas de cargar la imagen
      let imageData: string | null = null;
      
      // Si la URL ya es un dataURL, usarlo directamente
      if (biz.logoUrl.startsWith('data:image')) {
        imageData = biz.logoUrl;
      } else {
        // Si es una URL, intentar descargarla
        try {
          const response = await fetch(biz.logoUrl);
          if (response.ok) {
            const blob = await response.blob();
            imageData = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(blob);
            });
          }
        } catch (fetchError) {
          console.warn('Error fetching logo:', fetchError);
        }
      }
      
      // Si tenemos datos de imagen, agregar al PDF
      if (imageData) {
        try {
          pdf.addImage(imageData, 'PNG', margin, y, 18, 18);
          logoLoaded = true;
        } catch (addImageError) {
          console.warn('Error adding image to PDF:', addImageError);
        }
      }
    } catch (error) {
      console.warn('Error loading logo:', error);
    }
  }

  // Si el logo no se cargó, mostrar iniciales
  if (!logoLoaded) {
    drawInitial(pdf, margin, y, pr, pg, pb);
  }

  // Company name
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.setTextColor(pr, pg, pb);
  pdf.text(biz.name || 'TechFix', margin + 22, y + 7);

  // Address, CUIT, email
  let infoY = y + 12;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(...grayColor);
  if (biz.address) { pdf.text(biz.address, margin + 22, infoY); infoY += 4; }
  if (biz.cuit) { pdf.text(`CUIT: ${biz.cuit}`, margin + 22, infoY); infoY += 4; }
  if (biz.email) { pdf.text(biz.email, margin + 22, infoY); infoY += 4; }

  // Right side: order info
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('ORDEN DE SERVICIO', pageWidth - margin, y + 3, { align: 'right' });
  pdf.setFontSize(15);
  pdf.setTextColor(...textColor);
  pdf.text(`${orderNumber}`, pageWidth - margin, y + 10, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(...grayColor);
  const fechaStr = orderData.fecha_ingreso
    ? new Date(orderData.fecha_ingreso).toLocaleDateString('es-AR')
    : new Date().toLocaleDateString('es-AR');
  pdf.text(`Fecha: ${fechaStr}`, pageWidth - margin, y + 16, { align: 'right' });

  y += 22;

  // ═══ CLIENTE / DISPOSITIVO / IMEI / DNI ═══
  const quarter = contentWidth / 4;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('CLIENTE', margin, y);
  pdf.text('DISPOSITIVO', margin + quarter, y);
  pdf.text('IMEI', margin + quarter * 2, y);
  pdf.text('DNI', margin + quarter * 3, y);
  y += 4;

  pdf.setFontSize(9);
  pdf.setTextColor(...textColor);
  pdf.setFont('helvetica', 'bold');
  pdf.text(clientName, margin, y, { maxWidth: quarter - 2 });
  pdf.text(deviceName, margin + quarter, y, { maxWidth: quarter - 2 });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(...grayColor);
  pdf.text(imei, margin + quarter * 2, y);
  pdf.text(clientDni, margin + quarter * 3, y);
  y += 4;

  pdf.setFontSize(7);
  pdf.setTextColor(...grayColor);
  pdf.text(clientPhone, margin, y, { maxWidth: quarter - 2 });
  y += 7;

  // ═══ DESCRIPCIÓN DEL PROBLEMA ═══
  pdf.setDrawColor(230, 230, 230);
  pdf.line(margin, y, margin + contentWidth, y);
  y += 3;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...textColor);
  pdf.text('DESCRIPCIÓN DEL PROBLEMA', margin, y);
  y += 5;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(...grayColor);
  const descLines = pdf.splitTextToSize(problemDesc, contentWidth);
  pdf.text(descLines, margin, y);
  y += descLines.length * 3.5 + 5;

  // ═══ ESTADO ═══
  pdf.setDrawColor(230, 230, 230);
  pdf.line(margin, y, margin + contentWidth, y);
  y += 3;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...textColor);
  pdf.text('ESTADO', margin, y);
  y += 5;
  pdf.setFillColor(219, 234, 254);
  pdf.roundedRect(margin, y - 3, 28, 6, 2, 2, 'F');
  pdf.setFontSize(7);
  pdf.setTextColor(30, 64, 175);
  pdf.text(statusText.toUpperCase(), margin + 2, y + 0.5);
  y += 10;

  // ═══ GARANTÍA Y CONDICIONES ═══
  pdf.setDrawColor(230, 230, 230);
  pdf.line(margin, y, margin + contentWidth, y);
  y += 3;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...textColor);
  pdf.text('GARANTÍA Y CONDICIONES', margin, y);
  y += 5;
  const warrantyText = biz.warrantyTerms || 'La reparación incluye garantía por defectos de fabricación y mano de obra. No cubre daños por humedad, golpes, caídas, mal uso o intentos de reparación no autorizados.';
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(...grayColor);
  const warrantyLines = pdf.splitTextToSize(warrantyText, contentWidth);
  pdf.text(warrantyLines, margin, y);
  y += warrantyLines.length * 3 + 5;

  // ═══ TOTAL ═══
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('TOTAL ESTIMADO', pageWidth - margin, y, { align: 'right' });
  pdf.setFontSize(18);
  pdf.setTextColor(pr, pg, pb);
  pdf.text(`$${total}`, pageWidth - margin, y + 7, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6);
  pdf.setTextColor(...grayColor);
  pdf.text('Excl. impuestos aplicables', pageWidth - margin, y + 12, { align: 'right' });
  y += 18;

  // ═══ LÍNEA DE CORTE ═══
  pdf.setDrawColor(115, 118, 134);
  pdf.setLineDashPattern([3, 3], 0);
  pdf.line(margin, y, margin + contentWidth, y);
  pdf.setLineDashPattern([], 0);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6);
  pdf.setTextColor(115, 118, 134);
  pdf.text('✂ Cortar aquí para copia técnica', pageWidth / 2, y - 1.5, { align: 'center' });
  y += 5;

  // ═══ COPIA DE RUTA TÉCNICA ═══
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('COPIA DE RUTA TÉCNICA', margin, y);
  pdf.setFontSize(10);
  pdf.setTextColor(...textColor);
  pdf.text(orderNumber, margin, y + 5);

  pdf.setFillColor(219, 234, 254);
  pdf.roundedRect(pageWidth - margin - 22, y + 1, 22, 6, 2, 2, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(30, 64, 175);
  pdf.text('ESTÁNDAR', pageWidth - margin - 11, y + 5, { align: 'center' });
  pdf.setTextColor(...mutedColor);
  pdf.text('PRIORIDAD', pageWidth - margin - 11, y - 1, { align: 'center' });
  y += 12;

  // ═══ DATOS DEL CLIENTE ═══
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('DATOS DEL CLIENTE', margin, y);
  y += 4;

  pdf.setDrawColor(230, 230, 230);
  pdf.line(margin, y, margin + contentWidth, y);
  y += 3;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('CLIENTE', margin, y);
  pdf.text('TELÉFONO', margin + 60, y);
  pdf.text('DNI', margin + 120, y);
  y += 4;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(...textColor);
  pdf.text(clientName, margin, y);
  pdf.text(clientPhone, margin + 60, y);
  pdf.text(clientDni, margin + 120, y);
  y += 6;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('DISPOSITIVO', margin, y);
  pdf.text('IMEI', margin + 60, y);
  y += 4;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(...textColor);
  pdf.text(deviceName, margin, y);
  pdf.text(imei, margin + 60, y);
  y += 8;

  // ═══ DISPOSITIVO + PARTES ═══
 
  const tableX = margin + 60;
  const tableW = contentWidth - 60;
  
  const parts = orderData.repuestos || [];

  if (parts.length > 0) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6);
    pdf.setTextColor(...mutedColor);
    pdf.text('N° DE PARTE / DESCRIPCIÓN', tableX, y);
    pdf.text('CANT.', tableX + tableW - 20, y);
    pdf.text('UBICACIÓN', tableX + tableW - 8, y);

    pdf.setDrawColor(195, 197, 215);
    pdf.line(tableX, y + 3, tableX + tableW, y + 3);

    parts.slice(0, 4).forEach((p: any, i: number) => {
      const py = y + 7 + i * 5;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7);
      pdf.setTextColor(...grayColor);
      pdf.text(p?.nombre || p?.descripcion || '', tableX, py, { maxWidth: tableW - 30 });
      pdf.text(p?.cantidad?.toString() || '1', tableX + tableW - 20, py);
      pdf.text(p?.ubicacion || '', tableX + tableW - 8, py);
    });

    y += 7 + Math.min(parts.length, 4) * 5 + 3;
  } else {
    pdf.setFont('helvetica', 'italic');
    pdf.setFontSize(6);
    pdf.setTextColor(...grayColor);
    pdf.text('Sin repuestos asignados', tableX, y + 5);
    y += 10;
  }

  // ═══ DESCRIPCIÓN DEL PROBLEMA (copia técnica) ═══
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('DESCRIPCIÓN DEL PROBLEMA', tableX, y);
  pdf.setDrawColor(148, 163, 184);
  pdf.rect(tableX, y + 3, tableW, 10);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6);
  pdf.setTextColor(...grayColor);
  const techDescLines = pdf.splitTextToSize(problemDesc, tableW - 4);
  pdf.text(techDescLines.slice(0, 3), tableX + 2, y + 7);
  y += 18;

  // ═══ NOMBRE DEL TÉCNICO ASIGNADO ═══
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('NOMBRE DEL TÉCNICO ASIGNADO', margin, y);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(...grayColor);
  pdf.text(techName || '_________________', margin, y + 5);

  return pdf;
}

function drawInitial(pdf: jsPDF, x: number, y: number, r: number, g: number, b: number) {
  pdf.setFillColor(r, g, b);
  pdf.roundedRect(x, y, 18, 18, 3, 3, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.setTextColor(255, 255, 255);
  pdf.text('T', x + 9, y + 12, { align: 'center' });
}
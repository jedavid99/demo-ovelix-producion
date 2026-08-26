import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { loadBusinessInfo } from './pdfConfig';

export async function generateThermalLabelPDF(orderData: any): Promise<jsPDF> {
  const biz = await loadBusinessInfo();
  const businessName = biz.name || 'TechFix';

  const formatDate = (dateString: string) => {
    if (!dateString) return '--/--/----';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  const deviceInfo = {
    orden: orderData.numero_reparacion || orderData.id,
    dispositivo: `${orderData.marca || ''} ${orderData.modelo || ''}`.trim() || orderData.dispositivo,
    serial: orderData.serial_number,
    cliente: orderData.cliente_nombre || orderData.cliente?.nombre_completo || orderData.cliente?.nombre,
    telefono: orderData.cliente_telefono || orderData.cliente?.telefono,
    total: orderData.total_reparacion,
  };

  // Generar QR con mejor calidad
  const qrDataUrl = await QRCode.toDataURL(JSON.stringify(deviceInfo), {
    width: 300,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#000000',
      light: '#FFFFFF'
    }
  });

  // Etiqueta de 80mm x 80mm (tamaño estándar)
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [80, 80] });
  const orderNumber = orderData.numero_reparacion || orderData.id;
  
  pdf.setProperties({
    title: `Etiqueta Térmica #${orderNumber}`,
    subject: `Etiqueta Térmica #${orderNumber}`,
    creator: businessName || 'TechFix'
  });

  const pageWidth = 80;
  const margin = 4;
  const maxX = pageWidth - margin;
  let y = margin + 1;



  


  // ═══ NÚMERO DE ORDEN (destacado) ═══
  const orderText = `#${orderNumber}`;
  const orderWidth = pdf.getTextWidth(orderText) + 6;
  const orderX = (pageWidth - orderWidth) / 2;
  pdf.setFillColor(0, 0, 0);
  pdf.roundedRect(orderX - 2, y - 1, orderWidth + 4, 6, 1.5, 1.5, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'bold');
  pdf.text(orderText, pageWidth / 2, y + 3.5, { align: 'center' });
  pdf.setTextColor(0);
  y += 8;

  // ═══ DATOS CLIENTE ═══
  // Línea separadora
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.2);
  pdf.line(margin, y, maxX, y);
  y += 3;

  pdf.setFontSize(5.5);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(100, 100, 100);
  pdf.text('CLIENTE', margin, y);
  pdf.text('FECHA', maxX, y, { align: 'right' });
  y += 3.5;
  
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0);
  pdf.setFontSize(7);
  const clientName = orderData.cliente_nombre || orderData.cliente?.nombre_completo || orderData.cliente?.nombre || '---';
  const shortName = clientName.length > 20 ? clientName.substring(0, 18) + '..' : clientName;
  pdf.text(shortName, margin, y);
  pdf.text(formatDate(orderData.fecha_ingreso), maxX, y, { align: 'right' });
  y += 5;

  // ═══ DISPOSITIVO ═══
  pdf.setFontSize(5.5);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(100, 100, 100);
  pdf.text('DISPOSITIVO', margin, y);
  y += 3.5;
  
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0);
  pdf.setFontSize(6.5);
  const deviceName = `${orderData.marca || ''} ${orderData.modelo || ''}`.trim() || orderData.dispositivo || '---';
  const shortDevice = deviceName.length > 25 ? deviceName.substring(0, 23) + '..' : deviceName;
  pdf.text(shortDevice, margin, y);
  
  // Mostrar IMEI si existe
  if (orderData.imei) {
    pdf.setFontSize(5);
    pdf.setTextColor(120, 120, 120);
    pdf.text(`IMEI: ${orderData.imei}`, margin, y + 3.5);
    y += 5;
  } else {
    y += 4;
  }

  // ═══ TELÉFONO ═══
  if (orderData.cliente_telefono || orderData.cliente?.telefono) {
    pdf.setFontSize(5.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(100, 100, 100);
    pdf.text('TELÉFONO', margin, y);
    y += 3.5;
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(0);
    pdf.setFontSize(6.5);
    pdf.text(orderData.cliente_telefono || orderData.cliente?.telefono || '', margin, y);
    y += 5;
  }

  // Línea separadora antes del QR
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.2);
  pdf.line(margin, y, maxX, y);
  y += 4;

  // ═══ QR CODE ═══
  const qrSize = 28;
  const qrX = (pageWidth - qrSize) / 2;
  
  // Sombra sutil del QR
  pdf.setFillColor(240, 240, 240);
  pdf.roundedRect(qrX + 1, y + 1, qrSize, qrSize, 2, 2, 'F');
  
  // QR principal
  pdf.addImage(qrDataUrl, 'PNG', qrX, y, qrSize, qrSize);
  y += qrSize + 3;

  // ═══ NOMBRE EMPRESA + TEXTO QR ═══
  pdf.setFontSize(6);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0);
  pdf.text(businessName.toUpperCase(), pageWidth / 2, y, { align: 'center' });
  y += 3;
  pdf.setFontSize(4.5);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(120, 120, 120);
  pdf.text('Escanee QR para detalles', pageWidth / 2, y, { align: 'center' });

  // ═══ AUTO IMPRESIÓN ═══
  pdf.autoPrint();
  
  return pdf;
}
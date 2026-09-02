import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { loadBusinessInfo } from './pdfConfig';
import type { TallerRepair } from '@/services/tallerRepairsService';

export async function generateTallerThermalLabelPDF(repair: TallerRepair): Promise<jsPDF> {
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

  const orderNumber = repair.numero_reparacion || repair.id.slice(0, 8);
  const deviceName = `${repair.marca || ''} ${repair.modelo || ''}`.trim() || repair.dispositivo || '—';
  const tallerName = repair.taller?.nombre || '—';

  const qrData = await QRCode.toDataURL(JSON.stringify({
    orden: orderNumber,
    dispositivo: deviceName,
    taller: tallerName,
    cliente: repair.cliente_nombre || '',
    telefono: repair.cliente_telefono || '',
    total: repair.precio,
  }), {
    width: 300,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: { dark: '#000000', light: '#FFFFFF' },
  });

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [80, 80] });
  const pageWidth = 80;
  const margin = 4;
  const maxX = pageWidth - margin;
  let y = margin + 1;

  pdf.setProperties({
    title: `Etiqueta Térmica #${orderNumber}`,
    subject: `Etiqueta Térmica #${orderNumber}`,
    creator: businessName,
  });

  // ═══ NÚMERO DE ORDEN ═══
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

  // ═══ SEPARADOR ═══
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.2);
  pdf.line(margin, y, maxX, y);
  y += 3;

  // ═══ TALLER ═══
  pdf.setFontSize(5.5);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(100, 100, 100);
  pdf.text('TALLER', margin, y);
  pdf.text('FECHA', maxX, y, { align: 'right' });
  y += 3.5;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0);
  pdf.setFontSize(7);
  const shortTaller = tallerName.length > 20 ? tallerName.substring(0, 18) + '..' : tallerName;
  pdf.text(shortTaller, margin, y);
  pdf.text(formatDate(repair.fecha_ingreso), maxX, y, { align: 'right' });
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
  const shortDevice = deviceName.length > 25 ? deviceName.substring(0, 23) + '..' : deviceName;
  pdf.text(shortDevice, margin, y);
  y += 4;

  // ═══ CLIENTE ═══
  if (repair.cliente_nombre) {
    pdf.setFontSize(5.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(100, 100, 100);
    pdf.text('CLIENTE', margin, y);
    y += 3.5;
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(0);
    pdf.setFontSize(6.5);
    const shortClient = repair.cliente_nombre.length > 22 ? repair.cliente_nombre.substring(0, 20) + '..' : repair.cliente_nombre;
    pdf.text(shortClient, margin, y);
    y += 4;
  }

  // ═══ TELÉFONO ═══
  if (repair.cliente_telefono) {
    pdf.setFontSize(5.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(100, 100, 100);
    pdf.text('TELÉFONO', margin, y);
    y += 3.5;
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(0);
    pdf.setFontSize(6.5);
    pdf.text(repair.cliente_telefono, margin, y);
    y += 4;
  }

  // ═══ SEPARADOR ═══
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.2);
  pdf.line(margin, y, maxX, y);
  y += 4;

  // ═══ QR CODE ═══
  const qrSize = 28;
  const qrX = (pageWidth - qrSize) / 2;
  pdf.setFillColor(240, 240, 240);
  pdf.roundedRect(qrX + 1, y + 1, qrSize, qrSize, 2, 2, 'F');
  pdf.addImage(qrData, 'PNG', qrX, y, qrSize, qrSize);
  y += qrSize + 3;

  // ═══ EMPRESA ═══
  pdf.setFontSize(6);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0);
  pdf.text(businessName.toUpperCase(), pageWidth / 2, y, { align: 'center' });
  y += 3;
  pdf.setFontSize(4.5);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(120, 120, 120);
  pdf.text('Escanee QR para detalles', pageWidth / 2, y, { align: 'center' });

  pdf.autoPrint();
  return pdf;
}

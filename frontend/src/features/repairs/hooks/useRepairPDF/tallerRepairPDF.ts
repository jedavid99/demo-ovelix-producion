import jsPDF from 'jspdf';
import { loadBusinessInfo } from './pdfConfig';
import type { TallerRepair } from '@/services/tallerRepairsService';

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.substring(0, 2), 16), parseInt(h.substring(2, 4), 16), parseInt(h.substring(4, 6), 16)];
}

function detectFormat(dataUrl: string): 'PNG' | 'JPEG' {
  if (dataUrl.includes('image/png')) return 'PNG';
  return 'JPEG';
}

const dataUrlCache = new Map<string, string>();

async function imageToDataUrl(url: string, dataUrlHint?: string): Promise<string | null> {
  if (dataUrlHint && dataUrlHint.startsWith('data:image')) return dataUrlHint;
  if (!url) return dataUrlHint || null;
  if (url.startsWith('data:image')) return url;
  if (dataUrlCache.has(url)) return dataUrlCache.get(url)!;
  try {
    const r = await fetch(url, { mode: 'cors' });
    if (!r.ok) return null;
    const blob = await r.blob();
    const result: string | null = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
    if (result) dataUrlCache.set(url, result);
    return result;
  } catch {
    return null;
  }
}

function drawInitial(pdf: jsPDF, x: number, y: number, r: number, g: number, b: number) {
  pdf.setFillColor(r, g, b);
  pdf.roundedRect(x, y, 30, 30, 4, 4, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.setTextColor(255, 255, 255);
  pdf.text('T', x + 15, y + 20, { align: 'center' });
}

export async function generateTallerRepairPDF(repair: TallerRepair): Promise<jsPDF> {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;

  const biz = await loadBusinessInfo();
  const [pr, pg, pb] = hexToRgb(biz.primaryColor);
  const textColor: [number, number, number] = [25, 28, 29];
  const grayColor: [number, number, number] = [67, 70, 84];
  const mutedColor: [number, number, number] = [85, 95, 109];

  const total = typeof repair.precio === 'number'
    ? repair.precio.toFixed(2)
    : (repair.precio?.toString() || '0.00');

  const descuento = typeof repair.descuento === 'number' ? repair.descuento : 0;
  const finalTotal = descuento > 0
    ? (parseFloat(total) * (1 - descuento / 100)).toFixed(2)
    : total;

  const orderNumber = repair.numero_reparacion || repair.id.slice(0, 8);
  const tallerName = repair.taller?.nombre || '—';
  const tallerPhone = repair.taller?.telefono || '—';
  const tallerContacto = repair.taller?.contacto || '—';
  const deviceName = `${repair.marca || ''} ${repair.modelo || ''}`.trim() || repair.dispositivo || '—';
  const problemDesc = repair.problema_reportado || 'No especificado';
  const statusText = repair.estado || 'INGRESADO';
  const prioridad = repair.prioridad || 'BAJA';

  let y = margin;

  // ═══ LOGO ═══
  let logoData: string | null = null;
  if (biz.logoDataUrl) logoData = biz.logoDataUrl;
  else if (biz.logoUrl) logoData = await imageToDataUrl(biz.logoUrl, biz.logoDataUrl);

  if (biz.showWatermark && logoData) {
    try {
      const fmt = detectFormat(logoData);
      pdf.setGState(new (pdf as any).GState({ opacity: 0.06 }));
      pdf.addImage(logoData, fmt, (pageWidth - 60) / 2, 100, 60, 60);
      pdf.setGState(new (pdf as any).GState({ opacity: 1 }));
    } catch {}
  }

  let logoLoaded = false;
  if (logoData) {
    try {
      const fmt = detectFormat(logoData);
      pdf.addImage(logoData, fmt, margin, y, 30, 30);
      logoLoaded = true;
    } catch {}
  }
  if (!logoLoaded) drawInitial(pdf, margin, y, pr, pg, pb);

  const logoOffset = 34;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.setTextColor(pr, pg, pb);
  pdf.text(biz.name || 'TechFix', margin + logoOffset, y + 9);

  let infoY = y + 14;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(...grayColor);
  if (biz.address) { pdf.text(biz.address, margin + logoOffset, infoY); infoY += 4; }
  if (biz.cuit) { pdf.text(`CUIT: ${biz.cuit}`, margin + logoOffset, infoY); infoY += 4; }
  if (biz.email) { pdf.text(biz.email, margin + logoOffset, infoY); infoY += 4; }

  // Nro de orden
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('ORDEN DE SERVICIO — TALLER EXTERNO', pageWidth - margin, y + 3, { align: 'right' });
  pdf.setFontSize(15);
  pdf.setTextColor(...textColor);
  pdf.text(`${orderNumber}`, pageWidth - margin, y + 10, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(...grayColor);
  const fechaStr = repair.fecha_ingreso
    ? new Date(repair.fecha_ingreso).toLocaleDateString('es-AR')
    : new Date().toLocaleDateString('es-AR');
  pdf.text(`Fecha: ${fechaStr}`, pageWidth - margin, y + 16, { align: 'right' });

  y += 34;

  // ═══ TALLER / DISPOSITIVO / PRIORIDAD / ESTADO ═══
  const quarter = contentWidth / 4;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('TALLER', margin, y);
  pdf.text('DISPOSITIVO', margin + quarter, y);
  pdf.text('PRIORIDAD', margin + quarter * 2, y);
  pdf.text('ESTADO', margin + quarter * 3, y);
  y += 4;

  pdf.setFontSize(9);
  pdf.setTextColor(...textColor);
  pdf.setFont('helvetica', 'bold');
  pdf.text(tallerName, margin, y, { maxWidth: quarter - 2 });
  pdf.text(deviceName, margin + quarter, y, { maxWidth: quarter - 2 });

  // Badge prioridad
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  const prioridadColor = prioridad === 'ALTA' ? [220, 38, 38] : prioridad === 'MEDIA' ? [234, 179, 8] : [100, 116, 139];
  pdf.setTextColor(...prioridadColor as [number, number, number]);
  pdf.text(prioridad.toUpperCase(), margin + quarter * 2, y);

  // Badge estado
  pdf.setTextColor(...grayColor);
  pdf.text(statusText.replace(/_/g, ' '), margin + quarter * 3, y);
  y += 5;

  pdf.setFontSize(7);
  pdf.setTextColor(...grayColor);
  pdf.text(`Contacto: ${tallerContacto} | Tel: ${tallerPhone}`, margin, y);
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

  // ═══ NOTAS ═══
  if (repair.notas) {
    pdf.setDrawColor(230, 230, 230);
    pdf.line(margin, y, margin + contentWidth, y);
    y += 3;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7);
    pdf.setTextColor(...textColor);
    pdf.text('NOTAS', margin, y);
    y += 5;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...grayColor);
    const notasLines = pdf.splitTextToSize(repair.notas, contentWidth);
    pdf.text(notasLines, margin, y);
    y += notasLines.length * 3.5 + 5;
  }

  // ═══ GARANTÍA Y CONDICIONES ═══
  pdf.setDrawColor(230, 230, 230);
  pdf.line(margin, y, margin + contentWidth, y);
  y += 3;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...textColor);
  pdf.text('GARANTÍA Y CONDICIONES', margin, y);
  y += 5;
  const warrantyText = repair.tiene_garantia
    ? `Incluye garantía de ${repair.garantia_meses || 0} meses. ${biz.warrantyTerms || 'No cubre daños por humedad, golpes, caídas, mal uso o intentos de reparación no autorizados.'}`
    : biz.warrantyTerms || 'La reparación incluye garantía por defectos de fabricación y mano de obra. No cubre daños por humedad, golpes, caídas, mal uso o intentos de reparación no autorizados.';
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(...grayColor);
  const warrantyLines = pdf.splitTextToSize(warrantyText, contentWidth);
  pdf.text(warrantyLines, margin, y);
  y += warrantyLines.length * 3 + 5;

  // ═══ TOTALES ═══
  pdf.setDrawColor(230, 230, 230);
  pdf.line(margin, y, margin + contentWidth, y);
  y += 4;

  if (descuento > 0) {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...grayColor);
    pdf.text('Subtotal:', margin, y);
    pdf.text(`$${total}`, pageWidth - margin, y, { align: 'right' });
    y += 5;
    pdf.text(`Descuento (${descuento}%):`, margin, y);
    pdf.setTextColor(220, 38, 38);
    pdf.text(`-$${(parseFloat(total) * descuento / 100).toFixed(2)}`, pageWidth - margin, y, { align: 'right' });
    y += 5;
  }

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('TOTAL ESTIMADO', pageWidth - margin, y, { align: 'right' });
  pdf.setFontSize(18);
  pdf.setTextColor(pr, pg, pb);
  pdf.text(`$${finalTotal}`, pageWidth - margin, y + 7, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6);
  pdf.setTextColor(...grayColor);
  pdf.text('Excl. impuestos aplicables', pageWidth - margin, y + 12, { align: 'right' });
  y += 18;

  // ═══ PAGO ═══
  pdf.setDrawColor(230, 230, 230);
  pdf.line(margin, y, margin + contentWidth, y);
  y += 4;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('ESTADO DE PAGO', margin, y);
  y += 5;
  const pagadoColor: [number, number, number] = repair.pagado ? [22, 163, 74] : [220, 38, 38];
  const pagadoBg: [number, number, number] = repair.pagado ? [220, 252, 231] : [254, 226, 226];
  pdf.setFillColor(...pagadoBg);
  pdf.roundedRect(margin, y - 3, 30, 6, 2, 2, 'F');
  pdf.setFontSize(7);
  pdf.setTextColor(...pagadoColor);
  pdf.text(repair.pagado ? 'PAGADO' : 'NO PAGADO', margin + 2, y + 0.5);
  y += 10;

  // ═══ FIRMA ═══
  if (y + 30 > pdf.internal.pageSize.getHeight() - 12) { pdf.addPage(); y = 12; }
  pdf.setDrawColor(115, 118, 134);
  pdf.setLineDashPattern([3, 3], 0);
  pdf.line(margin, y, margin + contentWidth, y);
  pdf.setLineDashPattern([], 0);
  y += 8;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('FIRMA DEL RESPONSABLE DEL TALLER', margin + contentWidth * 0.25, y, { align: 'center' });
  pdf.text('FIRMA DE RECEPCIÓN', margin + contentWidth * 0.75, y, { align: 'center' });
  y += 15;

  pdf.setDrawColor(200, 200, 200);
  pdf.line(margin + 10, y, margin + contentWidth * 0.5 - 5, y);
  pdf.line(margin + contentWidth * 0.5 + 5, y, margin + contentWidth - 10, y);
  y += 10;

  // ═══ LÍNEA DE CORTE ═══
  if (y + 65 > pdf.internal.pageSize.getHeight() - 12) { pdf.addPage(); y = 12; }
  pdf.setDrawColor(115, 118, 134);
  pdf.setLineDashPattern([3, 3], 0);
  pdf.line(margin, y, margin + contentWidth, y);
  pdf.setLineDashPattern([], 0);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6);
  pdf.setTextColor(115, 118, 134);
  pdf.text('✂ Cortar aquí para copia técnica — conservar para el técnico', pageWidth / 2, y - 1.5, { align: 'center' });
  y += 6;

  // Fondo para copia técnica
  pdf.setFillColor(248, 250, 252);
  pdf.roundedRect(margin - 1, y, contentWidth + 2, 60, 2, 2, 'F');
  y += 6;

  // ═══ COPIA DE RUTA TÉCNICA ═══
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('COPIA DE RUTA TÉCNICA — TALLER EXTERNO', margin, y);
  pdf.setFontSize(10);
  pdf.setTextColor(...textColor);
  pdf.text(orderNumber, margin, y + 5);

  // Badge prioridad
  pdf.setFillColor(219, 234, 254);
  pdf.roundedRect(pageWidth - margin - 22, y + 1, 22, 6, 2, 2, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(30, 64, 175);
  pdf.text(prioridad.toUpperCase(), pageWidth - margin - 11, y + 5, { align: 'center' });
  pdf.setTextColor(...mutedColor);
  pdf.text('PRIORIDAD', pageWidth - margin - 11, y - 1, { align: 'center' });
  y += 14;

  // ═══ DATOS DEL TALLER Y DISPOSITIVO ═══
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('DATOS DEL TALLER', margin, y);
  y += 4;

  pdf.setDrawColor(230, 230, 230);
  pdf.line(margin, y, margin + contentWidth, y);
  y += 4;

  const half = contentWidth / 2;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('TALLER', margin, y);
  pdf.text('CONTACTO', margin + half, y);
  y += 4;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(...textColor);
  pdf.text(tallerName, margin, y);
  pdf.text(tallerContacto, margin + half, y);
  y += 7;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('DISPOSITIVO', margin, y);
  pdf.text('ESTADO', margin + half, y);
  y += 4;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(...textColor);
  pdf.text(deviceName, margin, y);
  pdf.text(statusText.replace(/_/g, ' '), margin + half, y);
  y += 8;

  // ═══ DESCRIPCIÓN DEL PROBLEMA ═══
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('DESCRIPCIÓN DEL PROBLEMA', margin, y);
  pdf.setDrawColor(148, 163, 184);
  pdf.rect(margin, y + 3, contentWidth, 10);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6);
  pdf.setTextColor(...grayColor);
  const techDescLines = pdf.splitTextToSize(problemDesc, contentWidth - 4);
  pdf.text(techDescLines.slice(0, 3), margin + 2, y + 7);
  y += 16;

  // ═══ NOTAS ═══
  if (repair.notas) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6);
    pdf.setTextColor(...mutedColor);
    pdf.text('NOTAS', margin, y);
    y += 4;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(...grayColor);
    const notasLines = pdf.splitTextToSize(repair.notas, contentWidth);
    pdf.text(notasLines.slice(0, 2), margin, y);
    y += Math.min(notasLines.length, 2) * 3 + 4;
  }

  // ═══ NOMBRE DEL TÉCNICO ASIGNADO ═══
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('NOMBRE DEL TÉCNICO ASIGNADO', margin, y);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(...grayColor);
  pdf.text('________________________', margin, y + 5);

  return pdf;
}

export async function generateMultiTallerRepairPDF(repairs: TallerRepair[]): Promise<jsPDF> {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;

  const biz = await loadBusinessInfo();
  const [pr, pg, pb] = hexToRgb(biz.primaryColor);
  const textColor: [number, number, number] = [25, 28, 29];
  const grayColor: [number, number, number] = [67, 70, 84];
  const mutedColor: [number, number, number] = [85, 95, 109];

  let logoData: string | null = null;
  if (biz.logoDataUrl) logoData = biz.logoDataUrl;
  else if (biz.logoUrl) logoData = await imageToDataUrl(biz.logoUrl, biz.logoDataUrl);

  for (let i = 0; i < repairs.length; i++) {
    const repair = repairs[i];
    if (i > 0) pdf.addPage();

    let y = margin;

    // ═══ HEADER (simplified) ═══
    let logoLoaded = false;
    if (logoData) {
      try {
        const fmt = detectFormat(logoData);
        pdf.addImage(logoData, fmt, margin, y, 25, 25);
        logoLoaded = true;
      } catch {}
    }
    if (!logoLoaded) drawInitial(pdf, margin, y, pr, pg, pb);

    const logoOffset = 29;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.setTextColor(pr, pg, pb);
    pdf.text(biz.name || 'TechFix', margin + logoOffset, y + 8);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(...grayColor);
    if (biz.address) pdf.text(biz.address, margin + logoOffset, y + 12);
    if (biz.cuit) pdf.text(`CUIT: ${biz.cuit}`, margin + logoOffset, y + 16);

    const orderNumber = repair.numero_reparacion || repair.id.slice(0, 8);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7);
    pdf.setTextColor(...mutedColor);
    pdf.text(`REPARACIÓN ${i + 1}/${repairs.length}`, pageWidth - margin, y + 3, { align: 'right' });
    pdf.setFontSize(13);
    pdf.setTextColor(...textColor);
    pdf.text(`${orderNumber}`, pageWidth - margin, y + 9, { align: 'right' });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(...grayColor);
    const fechaStr = repair.fecha_ingreso
      ? new Date(repair.fecha_ingreso).toLocaleDateString('es-AR')
      : '—';
    pdf.text(`Fecha: ${fechaStr}`, pageWidth - margin, y + 14, { align: 'right' });

    y += 30;

    // ═══ TALLER / DISPOSITIVO ═══
    const half = contentWidth / 2;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6);
    pdf.setTextColor(...mutedColor);
    pdf.text('TALLER', margin, y);
    pdf.text('DISPOSITIVO', margin + half, y);
    y += 4;

    const tallerName = repair.taller?.nombre || '—';
    const deviceName = `${repair.marca || ''} ${repair.modelo || ''}`.trim() || repair.dispositivo || '—';
    pdf.setFontSize(9);
    pdf.setTextColor(...textColor);
    pdf.setFont('helvetica', 'bold');
    pdf.text(tallerName, margin, y, { maxWidth: half - 2 });
    pdf.text(deviceName, margin + half, y, { maxWidth: half - 2 });
    y += 5;

    // Estado / Prioridad
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6);
    pdf.setTextColor(...mutedColor);
    pdf.text('ESTADO', margin, y);
    pdf.text('PRIORIDAD', margin + half, y);
    y += 4;
    pdf.setFontSize(8);
    pdf.setTextColor(...grayColor);
    pdf.setFont('helvetica', 'normal');
    pdf.text((repair.estado || '').replace(/_/g, ' '), margin, y);
    pdf.text((repair.prioridad || 'BAJA').toUpperCase(), margin + half, y);
    y += 7;

    // ═══ PROBLEMA ═══
    pdf.setDrawColor(230, 230, 230);
    pdf.line(margin, y, margin + contentWidth, y);
    y += 3;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6);
    pdf.setTextColor(...mutedColor);
    pdf.text('PROBLEMA REPORTADO', margin, y);
    y += 4;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(...grayColor);
    const descLines = pdf.splitTextToSize(repair.problema_reportado || 'No especificado', contentWidth);
    pdf.text(descLines.slice(0, 4), margin, y);
    y += Math.min(descLines.length, 4) * 3 + 4;

    // ═══ NOTAS ═══
    if (repair.notas) {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(6);
      pdf.setTextColor(...mutedColor);
      pdf.text('NOTAS', margin, y);
      y += 4;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7);
      pdf.setTextColor(...grayColor);
      const notasLines = pdf.splitTextToSize(repair.notas, contentWidth);
      pdf.text(notasLines.slice(0, 2), margin, y);
      y += Math.min(notasLines.length, 2) * 3 + 4;
    }

    // ═══ PRECIO ═══
    pdf.setDrawColor(230, 230, 230);
    pdf.line(margin, y, margin + contentWidth, y);
    y += 4;

    const precio = typeof repair.precio === 'number' ? repair.precio : parseFloat(repair.precio?.toString() || '0');
    const descuento = typeof repair.descuento === 'number' ? repair.descuento : 0;
    const finalPrice = descuento > 0 ? precio * (1 - descuento / 100) : precio;

    if (descuento > 0) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7);
      pdf.setTextColor(...grayColor);
      pdf.text(`Subtotal: $${precio.toFixed(2)}`, margin, y);
      pdf.text(`Descuento (${descuento}%): -$${(precio * descuento / 100).toFixed(2)}`, margin, y + 4);
      y += 8;
    }

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.setTextColor(pr, pg, pb);
    pdf.text(`$${finalPrice.toFixed(2)}`, pageWidth - margin, y, { align: 'right' });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6);
    pdf.setTextColor(...grayColor);
    pdf.text('TOTAL', pageWidth - margin, y - 4, { align: 'right' });
    y += 8;

    // ═══ PAGO ═══
    const pagadoColor: [number, number, number] = repair.pagado ? [22, 163, 74] : [220, 38, 38];
    const pagadoBg: [number, number, number] = repair.pagado ? [220, 252, 231] : [254, 226, 226];
    pdf.setFillColor(...pagadoBg);
    pdf.roundedRect(margin, y - 3, 25, 6, 2, 2, 'F');
    pdf.setFontSize(7);
    pdf.setTextColor(...pagadoColor);
    pdf.text(repair.pagado ? 'PAGADO' : 'NO PAGADO', margin + 2, y + 0.5);

    // Garantía badge
    if (repair.tiene_garantia) {
      pdf.setFillColor(220, 252, 231);
      pdf.roundedRect(margin + 30, y - 3, 40, 6, 2, 2, 'F');
      pdf.setFontSize(7);
      pdf.setTextColor(22, 163, 74);
      pdf.text(`GARANTÍA ${repair.garantia_meses || 0} MESES`, margin + 32, y + 0.5);
    }
  }

  return pdf;
}

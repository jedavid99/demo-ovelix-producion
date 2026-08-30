import jsPDF from 'jspdf';
import api from '@/services/api';
import { loadBusinessInfo } from './pdfConfig';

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
  // Race with timeout 300ms — no bloquea el PDF
  const proxyPromise = (async () => {
    try {
      const res = await api.get('/business-info/logo-proxy', { params: { url } });
      const data = (res.data as any)?.dataUrl || (res.data as any)?.data?.dataUrl || null;
      if (data) {
        dataUrlCache.set(url, data);
        return data;
      }
    } catch (e) {
      console.warn('[serviceOrderPDF] proxy failed:', e);
    }
    return null;
  })();
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 300));
  const raced = await Promise.race([proxyPromise, timeout]);
  if (raced) return raced;
  // Si timeout, intentamos direct fetch rápido pero sin bloquear mucho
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

export function preloadServiceOrderAssets() {
  loadBusinessInfo().then((biz) => {
    if (biz.logoUrl) imageToDataUrl(biz.logoUrl, biz.logoDataUrl);
  }).catch(() => {});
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
  const imei = orderData.imei || 'SIN IMEI';
  const problemDesc = orderData.problema_reportado || 'No especificado';
  const statusText = orderData.estado || 'INGRESADO';
  const techName = orderData.tecnico_nombre
    || (orderData.tecnico_asignado ? `${orderData.tecnico_asignado.apellido || ''} ${orderData.tecnico_asignado.nombre || ''}`.trim() : '');

  let y = margin;

  // ═══ LOGO (usa logoDataUrl del backend si está, si no proxy con timeout) ═══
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
    } catch (e) {
      console.warn('[serviceOrderPDF] addImage error:', e);
    }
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

  y += 34;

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
  // Fondo para distinguir copia técnica
  pdf.setFillColor(248, 250, 252);
  pdf.roundedRect(margin - 1, y, contentWidth + 2, 62, 2, 2, 'F');
  y += 6;

  // ═══ COPIA DE RUTA TÉCNICA ═══
  // Título y número de orden
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('COPIA DE RUTA TÉCNICA', margin, y);
  pdf.setFontSize(10);
  pdf.setTextColor(...textColor);
  pdf.text(orderNumber, margin, y + 5);

  // Prioridad badge
  pdf.setFillColor(219, 234, 254);
  pdf.roundedRect(pageWidth - margin - 22, y + 1, 22, 6, 2, 2, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(30, 64, 175);
  pdf.text('ESTÁNDAR', pageWidth - margin - 11, y + 5, { align: 'center' });
  pdf.setTextColor(...mutedColor);
  pdf.text('PRIORIDAD', pageWidth - margin - 11, y - 1, { align: 'center' });
  y += 14;

  // ═══ DATOS DEL CLIENTE Y DISPOSITIVO ═══
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6);
  pdf.setTextColor(...mutedColor);
  pdf.text('DATOS DEL CLIENTE', margin, y);
  y += 4;

  pdf.setDrawColor(230, 230, 230);
  pdf.line(margin, y, margin + contentWidth, y);
  y += 4;

  // Cliente y DNI
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('CLIENTE', margin, y);
  pdf.text('DNI', margin + 80, y);
  pdf.text('TELÉFONO', margin + 130, y);
  y += 4;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(...textColor);
  pdf.text(clientName, margin, y);
  pdf.text(clientDni, margin + 80, y);
  pdf.text(clientPhone, margin + 130, y);
  y += 7;

  // Dispositivo e IMEI
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(...mutedColor);
  pdf.text('DISPOSITIVO', margin, y);
  pdf.text('IMEI', margin + 80, y);
  y += 4;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(...textColor);
  pdf.text(deviceName, margin, y);
  pdf.text(imei, margin + 80, y);
  y += 8;

  // ═══ TABLA DE PARTES ═══
  const parts = orderData.repuestos || [];
  if (parts.length > 0) {
    const tableW = contentWidth;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6);
    pdf.setTextColor(...mutedColor);
    pdf.text('N° DE PARTE / DESCRIPCIÓN', margin, y);
    pdf.text('CANT.', margin + tableW - 20, y);
    pdf.text('UBICACIÓN', margin + tableW - 8, y);

    pdf.setDrawColor(195, 197, 215);
    pdf.line(margin, y + 3, margin + tableW, y + 3);

    parts.slice(0, 4).forEach((p: any, i: number) => {
      const py = y + 7 + i * 5;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7);
      pdf.setTextColor(...grayColor);
      pdf.text(p?.nombre || p?.descripcion || '', margin, py, { maxWidth: tableW - 30 });
      pdf.text(p?.cantidad?.toString() || '1', margin + tableW - 20, py);
      pdf.text(p?.ubicacion || '', margin + tableW - 8, py);
    });

    y += 7 + Math.min(parts.length, 4) * 5 + 3;
  }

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
  pdf.roundedRect(x, y, 30, 30, 4, 4, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.setTextColor(255, 255, 255);
  pdf.text('T', x + 15, y + 20, { align: 'center' });
}
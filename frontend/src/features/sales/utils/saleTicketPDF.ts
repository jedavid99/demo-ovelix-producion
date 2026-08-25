import jsPDF from 'jspdf'
import type { StockItem } from '@/types/stock.types'
import { formatCurrency } from '@/utils/currency'

interface CartItem {
  product: StockItem
  qty: number
  priceUsed: number
}

interface TicketData {
  saleId?: string
  numeroComprobante?: string
  clientName?: string
  items: CartItem[]
  subtotal: number
  iva: number
  ivaRate: number
  total: number
  paymentMethod: string
  date?: Date
}

function loadBusiness(): { name: string; address: string; phone: string; cuit: string } {
  const defaults = { name: 'TechFix', address: '', phone: '', cuit: '' }
  try {
    const raw = localStorage.getItem('pdfConfig')
    if (raw) {
      const cfg = JSON.parse(raw)
      return {
        name: cfg.companyName || defaults.name,
        address: cfg.companyAddress || defaults.address,
        phone: cfg.companyPhone || defaults.phone,
        cuit: cfg.cuit || defaults.cuit,
      }
    }
  } catch {}
  return defaults
}

const PAYMENT_LABELS: Record<string, string> = {
  efectivo: 'Efectivo',
  tarjeta: 'Tarjeta',
  transferencia: 'Transferencia',
  multiple: 'Múltiple',
}

function drawTicket(pdf: jsPDF, data: TicketData, biz: ReturnType<typeof loadBusiness>): number {
  const now = data.date || new Date()
  const pageWidth = 80
  const margin = 4
  const maxX = pageWidth - margin

  let y = margin + 2

  // ── Business name ──
  pdf.setFontSize(10)
  pdf.setFont('helvetica', 'bold')
  pdf.setTextColor(0)
  pdf.text(biz.name, pageWidth / 2, y, { align: 'center' })
  y += 4

  // ── Address + phone ──
  if (biz.address || biz.phone) {
    pdf.setFontSize(6)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(100)
    const line = [biz.address, biz.phone].filter(Boolean).join(' | ')
    pdf.text(line, pageWidth / 2, y, { align: 'center' })
    y += 3
  }
  if (biz.cuit) {
    pdf.setFontSize(6)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(100)
    pdf.text(`CUIT: ${biz.cuit}`, pageWidth / 2, y, { align: 'center' })
    y += 3
  }
  pdf.setTextColor(0)

  // ── Dashed separator ──
  pdf.setDrawColor(150)
  pdf.setLineWidth(0.15)
  pdf.setLineDashPattern([1, 1], 0)
  pdf.line(margin, y, maxX, y)
  pdf.setLineDashPattern([], 0)
  y += 3

  // ── Ticket number ──
  const ticketId = data.numeroComprobante || data.saleId || '---'
  pdf.setFontSize(8)
  pdf.setFont('helvetica', 'bold')
  pdf.setTextColor(0)
  pdf.text(`TICKET #${ticketId}`, pageWidth / 2, y, { align: 'center' })
  y += 4

  // ── Date + payment method ──
  const dateStr = now.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const timeStr = now.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
  pdf.setFontSize(6)
  pdf.setFont('helvetica', 'normal')
  pdf.setTextColor(0)
  pdf.text(`${dateStr} ${timeStr}`, margin, y)
  pdf.text(PAYMENT_LABELS[data.paymentMethod] || data.paymentMethod, maxX, y, { align: 'right' })
  y += 3

  // ── Client ──
  if (data.clientName) {
    pdf.setFont('helvetica', 'bold')
    pdf.text('Cliente:', margin, y)
    pdf.setFont('helvetica', 'normal')
    pdf.text(data.clientName, margin + 12, y)
    y += 3
  }

  // ── Dashed separator ──
  pdf.setDrawColor(150)
  pdf.setLineDashPattern([1, 1], 0)
  pdf.line(margin, y, maxX, y)
  pdf.setLineDashPattern([], 0)
  y += 3

  // ── Column headers ──
  pdf.setFontSize(6)
  pdf.setFont('helvetica', 'bold')
  pdf.setTextColor(0)
  pdf.text('Artículo', margin, y)
  pdf.text('Cant', maxX - 22, y, { align: 'right' })
  pdf.text('P.Unit', maxX - 14, y, { align: 'right' })
  pdf.text('Subt.', maxX, y, { align: 'right' })
  y += 3

  // ── Items ──
  pdf.setFont('helvetica', 'normal')
  for (const item of data.items) {
    const name = item.product.nombre.length > 22
      ? item.product.nombre.substring(0, 20) + '..'
      : item.product.nombre
    pdf.text(name, margin, y)
    pdf.text(String(item.qty), maxX - 22, y, { align: 'right' })
    pdf.text(formatCurrency(item.priceUsed), maxX - 14, y, { align: 'right' })
    pdf.text(formatCurrency(item.priceUsed * item.qty), maxX, y, { align: 'right' })
    y += 3
  }

  // ── Solid separator ──
  y += 1
  pdf.setDrawColor(0)
  pdf.setLineWidth(0.3)
  pdf.line(margin, y, maxX, y)
  y += 4

  // ── Totals ──
  pdf.setFontSize(6)
  pdf.setFont('helvetica', 'normal')
  pdf.setTextColor(0)
  pdf.text('Subtotal:', margin, y)
  pdf.text(formatCurrency(data.subtotal), maxX, y, { align: 'right' })
  y += 3

  pdf.text(`IVA (${(data.ivaRate * 100).toFixed(0)}%):`, margin, y)
  pdf.text(formatCurrency(data.iva), maxX, y, { align: 'right' })
  y += 4

  // ── Total (bold, bigger) ──
  pdf.setFontSize(9)
  pdf.setFont('helvetica', 'bold')
  pdf.text('TOTAL:', margin, y)
  pdf.text(formatCurrency(data.total), maxX, y, { align: 'right' })
  y += 5

  // ── Dashed separator ──
  pdf.setDrawColor(150)
  pdf.setLineDashPattern([1, 1], 0)
  pdf.line(margin, y, maxX, y)
  pdf.setLineDashPattern([], 0)
  y += 4

  // ── Footer ──
  pdf.setFontSize(6)
  pdf.setFont('helvetica', 'normal')
  pdf.setTextColor(100)
  pdf.text('¡Gracias por su compra!', pageWidth / 2, y, { align: 'center' })
  y += 3
  pdf.text('Ticket no válido como factura', pageWidth / 2, y, { align: 'center' })
  y += 3

  return y
}

export function generateSaleTicketPDF(data: TicketData): jsPDF {
  const biz = loadBusiness()
  const pageWidth = 80
  const margin = 4

  // First pass: calculate height
  const tmpPdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [pageWidth, 50] })
  const contentHeight = drawTicket(tmpPdf, data, biz)

  // Create final PDF with correct height
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [pageWidth, contentHeight + margin],
  })

  const ticketId = data.numeroComprobante || data.saleId || '---'
  pdf.setProperties({
    title: `Ticket Venta #${ticketId}`,
    subject: `Ticket de venta #${ticketId}`,
    creator: biz.name,
  })

  // Second pass: draw for real
  drawTicket(pdf, data, biz)

  return pdf
}

export function downloadSaleTicket(data: TicketData): void {
  const pdf = generateSaleTicketPDF(data)
  const ticketId = data.numeroComprobante || data.saleId || Date.now()
  pdf.save(`ticket-venta-${ticketId}.pdf`)
}

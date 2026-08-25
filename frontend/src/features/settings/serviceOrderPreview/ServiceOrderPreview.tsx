import type { ServiceOrderData } from '../types';

export default function ServiceOrderPreviewOptimized({ data }: { data: ServiceOrderData; className?: string }) {
  return (
    <div className="bg-white text-[#191c1d] font-sans" style={{ fontFamily: 'Helvetica, Arial, sans-serif', fontSize: '11px' }}>
      <div className="max-w-[800px] mx-auto border border-[#c3c5d7] overflow-hidden">

        {/* ═══ HEADER ═══ */}
        <div className="flex justify-between items-start px-8 pt-8 pb-4">
          <div>
            <div className="w-16 h-16 bg-gradient-to-br from-[#2563eb] to-[#1e40af] rounded-lg flex items-center justify-center text-white font-bold text-2xl mb-2" style={{ borderRadius: '8px' }}>
              {data.companyName?.charAt(0) || 'T'}
            </div>
            <h1 className="text-xl font-bold text-[#003fb1] uppercase tracking-tight">{data.companyName || 'TechServe Pro'}</h1>
            
          </div>
          <div className="text-right">
            <div className="text-[9px] font-semibold uppercase text-[#64748b] tracking-wider">ORDEN DE SERVICIO</div>
            <div className="text-2xl font-bold text-[#191c1d]">{data.orderNumber || '#SO-2024-0001'}</div>
            <div className="text-[10px] font-mono text-[#64748b] mt-0.5">Fecha: {data.orderDate || '—'}</div>
          </div>
        </div>

        {/* ═══ CLIENTE / DISPOSITIVO ═══ */}
        <div className="grid grid-cols-2 px-8 pb-4 gap-4">
          <div className="border border-[#c3c5d7] p-3">
            <div className="text-[9px] font-semibold uppercase text-[#555f6d] tracking-wider mb-1">INFORMACIÓN DEL CLIENTE</div>
            <div className="text-sm font-bold text-[#191c1d]">{data.clientName || 'No especificado'}</div>
            <div className="text-[10px] text-[#434654] mt-1">{data.clientEmail || ''}</div>
            <div className="text-[10px] text-[#434654]">{data.clientPhone || ''}</div>
          </div>
          <div className="border border-[#c3c5d7] p-3">
            <div className="text-[9px] font-semibold uppercase text-[#555f6d] tracking-wider mb-1">INFORMACIÓN DEL DISPOSITIVO</div>
            <div className="text-sm font-bold text-[#191c1d]">{data.deviceModel || 'No especificado'}</div>
            <div className="text-[10px] text-[#434654] mt-1">N/S: {data.deviceSerial || 'SIN NUMERO DE IMEI'}</div>
            <div className="text-[10px] text-[#434654]">IMEI: {data.deviceImei || 'SIN IMEI '}</div>
          </div>
        </div>

        {/* ═══ DESCRIPCIÓN DEL PROBLEMA ═══ */}
        <div className="mx-8 mb-4 border border-[#c3c5d7]">
          <div className="bg-[#f3f4f5] px-4 py-1.5 border-b border-[#c3c5d7]">
            <span className="text-[9px] font-semibold uppercase text-[#191c1d] tracking-wider">DESCRIPCIÓN DEL PROBLEMA</span>
          </div>
          <div className="px-4 py-3 text-[10px] text-[#434654] min-h-[40px]">
            {data.repairDescription || 'No especificado'}
          </div>
        </div>

        {/* ═══ GARANTÍA ═══ */}
        {data.warrantyMonths && (
          <div className="mx-8 mb-4 border border-[#c3c5d7]">
            <div className="bg-[#f3f4f5] px-4 py-1.5 border-b border-[#c3c5d7]">
              <span className="text-[9px] font-semibold uppercase text-[#191c1d] tracking-wider">GARANTÍA - {data.warrantyMonths} MESES</span>
            </div>
            <div className="px-4 py-3 text-[9px] text-[#434654] leading-relaxed">
              {data.warrantyTerms || 'La reparación incluye garantía por el período especificado contra defectos de fabricación.'}
            </div>
          </div>
        )}

        {/* ═══ AUTORIZACIÓN + TOTAL ═══ */}
        <div className="grid grid-cols-2 px-8 pb-6">
          <div>
            <div className="text-[9px] font-semibold uppercase text-[#555f6d] tracking-wider mb-2">AUTORIZACIÓN DEL CLIENTE</div>
            <div className="border-b-2 border-[#94a3b8] h-8 w-48 mb-1" />
            <div className="text-[9px] font-mono text-[#64748b]">{data.clientName || 'Cliente'} - Firma Digital/Manual</div>
          </div>
          <div className="text-right">
            <div className="text-[9px] font-semibold uppercase text-[#555f6d] tracking-wider mb-1">TOTAL ESTIMADO</div>
            <div className="text-2xl font-bold text-[#003fb1]">${data.totalPrice || '0.00'}</div>
            <div className="text-[9px] text-[#64748b]">Excl. impuestos aplicables</div>
          </div>
        </div>

        {/* ═══ FOOTER ═══ */}
        <div className="border-t border-[#c3c5d7] px-8 py-2 flex items-center justify-between text-[8px] text-[#737686]">
          <span>{data.companyName || 'TechServe Pro'}</span>
          <span>{data.companyAddress || ''} | Tel: {data.companyPhone || ''} | Email: {data.companyEmail || ''}</span>
          <span>DOCUMENTO INTERNO CONFIDENCIAL</span>
        </div>

      </div>
    </div>
  );
}

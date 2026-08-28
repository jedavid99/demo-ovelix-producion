import { useEffect, useState } from 'react';
import { Camera, Eye, X, Image, Loader2, Package, Calendar, Hash, Check, Send } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Card, CardContent } from '@/shared/components/ui/card';
import { parsePhotoEntry, formatPhotoDate } from '@/shared/lib/photoUtils';
import { toast } from '@/shared/components/ui/use-toast';
import * as api from '../../api/whatsapp/whatsappApi';
import { whatsappApi } from '@/services/api';
import type { Contact, Message } from '../../whatsapp.types';

interface WhatsappEvidenceModalProps {
  open: boolean;
  onClose: () => void;
  contact: Contact | null;
  whatsappMessages: Message[];
}

interface RepairWithPhotos {
  id: string;
  orderNumber: string;
  device: string;
  status: string;
  date: string;
  photos: string[];
}

export function WhatsappEvidenceModal({ open, onClose, contact, whatsappMessages }: WhatsappEvidenceModalProps) {
  const [repairs, setRepairs] = useState<RepairWithPhotos[]>([]);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);

  useEffect(() => { if (!open) { setSelected(new Set()); setPreview(null); } }, [open]);
  useEffect(() => { setSelected(new Set()); }, [contact?.id]);

  useEffect(() => {
    if (!open || !contact) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const res = await api.getRepairsByClient(contact.id);
        const raw = (res.data as any)?.data;
        const data: any[] = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];
        const mapped: RepairWithPhotos[] = data.map((r: any) => ({
          id: r.id,
          orderNumber: r.numero_reparacion || r.numero_orden || r.id.slice(0, 8),
          device: r.dispositivo || `${r.marca || ''} ${r.modelo || ''}`.trim() || '—',
          status: r.estado || '—',
          date: r.fecha_ingreso ? new Date(r.fecha_ingreso).toLocaleDateString('es-AR') : '',
          photos: [...(Array.isArray(r.fotos_antes) ? r.fotos_antes : []), ...(Array.isArray(r.fotos_despues) ? r.fotos_despues : [])],
        }));
        if (!cancelled) setRepairs(mapped);
      } catch {
        if (!cancelled) setRepairs([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [open, contact]);

  const whatsappImages = whatsappMessages
    .filter((m) => m.attachment?.type === 'image' && m.attachment?.url)
    .map((m) => ({ url: m.attachment!.url, name: m.attachment!.name || 'WhatsApp', date: m.timestamp }));

  const totalOrders = repairs.length;
  const totalPhotos = repairs.reduce((a, r) => a + r.photos.length, 0) + whatsappImages.length;

  const toggleSelect = (url: string) => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(url)) n.delete(url); else n.add(url);
      return n;
    });
  };
  const clearSelection = () => setSelected(new Set());
  const allUrls = [
    ...repairs.flatMap((r) => r.photos.map((e) => parsePhotoEntry(e).url)),
    ...whatsappImages.map((w) => w.url),
  ];
  const toggleSelectAll = () => {
    if (selected.size === allUrls.length) clearSelection();
    else setSelected(new Set(allUrls));
  };
  const handleSendSelected = async () => {
    if (!contact || selected.size === 0) return;
    setSending(true);
    let ok = 0, fail = 0;
    for (const url of Array.from(selected)) {
      try { await whatsappApi.sendImage(contact.phone, url, `Evidencia - ${contact.name}`); ok++; } catch { fail++; }
    }
    setSending(false);
    if (ok > 0) toast({ title: `${ok} foto${ok>1?'s':''} enviada${ok>1?'s':''} por WhatsApp` });
    if (fail > 0) toast({ title: `Error en ${fail} foto(s)`, variant: 'destructive' });
    if (ok > 0) { clearSelection(); onClose(); }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col p-0 gap-0">
          <div className="h-1 w-full bg-gradient-to-r from-primary to-violet-500 shrink-0" />
          <DialogHeader className="px-6 pt-4 pb-3 pr-10">
            <DialogTitle className="flex items-center gap-2.5 text-[15px] font-bold">
              <span className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center"><Camera className="w-3.5 h-3.5 text-primary" /></span>
              Evidencias — {contact?.name || 'Cliente'}
              <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium">{totalPhotos} fotos</span>
              {selected.size > 0 && <span className="rounded-full bg-primary text-primary-foreground px-2 py-0.5 text-xs">{selected.size} seleccionadas</span>}
            </DialogTitle>
            <p className="text-xs text-muted-foreground mt-1">Toca una foto para seleccionar. Puedes enviar una o varias a la vez por WhatsApp.</p>
            {totalPhotos > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={toggleSelectAll}>{selected.size === allUrls.length ? 'Deseleccionar todo' : 'Seleccionar todo'}</Button>
                {selected.size > 0 && <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={clearSelection}>Limpiar</Button>}
              </div>
            )}
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
            {loading ? (
              <div className="flex items-center justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : repairs.length === 0 && whatsappImages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-muted-foreground border rounded-xl bg-muted/20">
                <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mb-3"><Image className="w-6 h-6 opacity-40" /></div>
                <p className="text-sm font-medium">Sin evidencias para este cliente</p>
                <p className="text-xs mt-1">Aún no hay órdenes ni fotos por WhatsApp</p>
              </div>
            ) : (
              <>
                {repairs.length > 0 ? (
                  <div className="space-y-4">
                    <p className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground flex items-center gap-2">
                      <Package className="h-3 w-3" /> Órdenes ({totalOrders})
                    </p>
                    {repairs.map((r) => (
                      <Card key={r.id} className="overflow-hidden">
                        <div className="px-4 py-3 border-b bg-muted/20 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <Badge variant="outline" className="font-mono text-[11px] gap-1 shrink-0"><Hash className="h-3 w-3" />{r.orderNumber}</Badge>
                            <span className="text-xs font-medium truncate">{r.device}</span>
                            <Badge variant="secondary" className="text-[10px] h-5 shrink-0">{r.status}</Badge>
                          </div>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1 shrink-0"><Calendar className="h-3 w-3" />{r.date}</span>
                        </div>
                        <CardContent className="p-3">
                          {r.photos.length === 0 ? (
                            <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
                              <Image className="h-4 w-4 opacity-50" /> Sin fotos para esta orden
                              {whatsappImages.length > 0 && <span className="text-[11px]">— hay {whatsappImages.length} foto{whatsappImages.length===1?'':'s'} por WhatsApp abajo</span>}
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {r.photos.map((entry, idx) => {
                                const photo = parsePhotoEntry(entry);
                                const sel = selected.has(photo.url);
                                return (
                                  <div key={idx} onClick={() => toggleSelect(photo.url)} className={`group relative aspect-square rounded-xl overflow-hidden border bg-muted cursor-pointer ${sel ? 'ring-2 ring-primary border-primary' : ''}`}>
                                    <img src={photo.url} alt={`${r.orderNumber} ${idx+1}`} loading="lazy" className="w-full h-full object-cover" />
                                    <div className={`absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent transition-opacity ${sel ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
                                    <div className={`absolute top-1.5 left-1.5 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors ${sel ? 'bg-primary border-primary text-white' : 'bg-white/80 border-white text-transparent'}`}>
                                      <Check className="w-3 h-3" />
                                    </div>
                                    <button onClick={(e) => { e.stopPropagation(); setPreview(photo.url); }} className="absolute top-1.5 right-1.5 h-7 w-7 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                    {photo.uploadedAt && (
                                      <div className="absolute bottom-1 left-1 right-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded-md truncate">
                                        {formatPhotoDate(photo.uploadedAt)}
                                      </div>
                                    )}
                                    <div className="absolute bottom-1 left-1 bg-primary/90 text-white text-[9px] px-1.5 py-0.5 rounded-full font-mono">{r.orderNumber}</div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">Sin órdenes de servicio para este cliente</div>
                )}

                {whatsappImages.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground flex items-center gap-2">
                      <Image className="h-3 w-3" /> Fotos por WhatsApp ({whatsappImages.length})
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {whatsappImages.map((img, i) => {
                        const sel = selected.has(img.url);
                        return (
                          <div key={i} onClick={() => toggleSelect(img.url)} className={`group relative aspect-square rounded-xl overflow-hidden border bg-muted cursor-pointer ${sel ? 'ring-2 ring-primary border-primary' : ''}`}>
                            <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                            <div className={`absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent transition-opacity ${sel ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
                            <div className={`absolute top-1.5 left-1.5 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors ${sel ? 'bg-primary border-primary text-white' : 'bg-white/80 border-white text-transparent'}`}>
                              <Check className="w-3 h-3" />
                            </div>
                            <button onClick={(e) => { e.stopPropagation(); setPreview(img.url); }} className="absolute top-1.5 right-1.5 h-7 w-7 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <div className="absolute bottom-1 left-1 right-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded-md flex items-center gap-1">
                              <span className="truncate">{img.name}</span>
                            </div>
                            <div className="absolute top-1 left-1 bg-emerald-500 text-white text-[9px] px-1.5 py-0.5 rounded-full">WhatsApp</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="border-t bg-muted/20 px-6 py-3 flex items-center justify-between gap-2 shrink-0">
            <span className="text-xs text-muted-foreground">{selected.size > 0 ? `${selected.size} seleccionada${selected.size>1?'s':''}` : 'Toca fotos para seleccionar'}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onClose} className="h-8">Cerrar</Button>
              <Button size="sm" onClick={handleSendSelected} disabled={selected.size === 0 || sending} className="h-8 gap-1.5">
                {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Enviar {selected.size > 0 ? `(${selected.size})` : ''} por WhatsApp
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {preview && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setPreview(null)}>
          <button onClick={() => setPreview(null)} className="absolute top-4 right-4 h-9 w-9 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"><X className="h-5 w-5" /></button>
          <img src={preview} alt="Preview" className="max-w-full max-h-[85vh] rounded-xl shadow-2xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </>
  );
}

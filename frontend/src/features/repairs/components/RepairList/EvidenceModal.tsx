import { useState, useEffect, useRef } from 'react';
import { Camera, Upload, Loader2, Calendar, Trash2, Image, Eye, X } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { useUpload } from '@/shared/hooks/useUpload';
import { parsePhotoEntry, createPhotoEntry, formatPhotoDate } from '@/shared/lib/photoUtils';
import { repairService } from '@/services/repairService';
import { toast } from '@/shared/components/ui/use-toast';
import { getRepairsCache } from '../../services/repairsCache';

interface EvidenceModalProps {
  open: boolean;
  onClose: () => void;
  repairId: string;
  onUpdated?: () => void;
}

export function EvidenceModal({ open, onClose, repairId, onUpdated }: EvidenceModalProps) {
  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { upload } = useUpload({ folder: 'repairs/evidence' });

  useEffect(() => {
    if (open && repairId) {
      const cached = (getRepairsCache()?.repairs.find((r: any) => r.id === repairId) as any)?.fotos_antes;
      if (Array.isArray(cached) && cached.length > 0) {
        setPhotos(cached);
        setLoading(false);
      } else {
        setLoading(true);
      }
      (repairService.getById(repairId) as Promise<any>)
        .then((res) => {
          const repair = res?.data?.data || res?.data || res;
          setPhotos(repair?.fotos_antes ?? cached ?? []);
        })
        .catch(() => {
          if (!cached) setPhotos([]);
        })
        .finally(() => setLoading(false));
    }
  }, [open, repairId]);

  const uploadFiles = async (files: FileList | File[]) => {
    if (!files.length) return;
    setUploading(true);
    try {
      const newPhotos = [...photos];
      for (const file of Array.from(files)) {
        const result = await upload(file);
        if (result) newPhotos.push(createPhotoEntry(result.url));
      }
      await repairService.update(repairId, { fotos_antes: newPhotos } as Record<string, unknown>);
      setPhotos(newPhotos);
      toast({ title: `${files.length} foto(s) subida(s)` });
      onUpdated?.();
    } catch {
      toast({ title: 'Error', description: 'No se pudieron subir las fotos', variant: 'destructive' });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    try {
      await repairService.update(repairId, { fotos_antes: newPhotos } as Record<string, unknown>);
      setPhotos(newPhotos);
      toast({ title: 'Foto eliminada' });
      onUpdated?.();
    } catch {
      toast({ title: 'Error', description: 'No se pudo eliminar la foto', variant: 'destructive' });
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col p-0 gap-0">
          <div className="h-1 w-full bg-gradient-to-r from-primary to-violet-500 shrink-0" />
          <DialogHeader className="px-6 pt-4 pb-3 pr-10">
            <DialogTitle className="flex items-center gap-2.5 text-[15px] font-bold">
              <span className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center"><Camera className="w-3.5 h-3.5 text-primary" /></span>
              Evidencias
              <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium">{photos.length}</span>
            </DialogTitle>
            <p className="text-xs text-muted-foreground mt-1">Documentá el estado del equipo con fotos — se guardan como prueba técnica</p>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {/* Dropzone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); uploadFiles(e.dataTransfer.files); }}
              onClick={() => !uploading && fileInputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors ${dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40 hover:bg-muted/30'} ${uploading ? 'pointer-events-none opacity-60' : ''}`}
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <Upload className="h-4 w-4 text-primary" />}
                </div>
                <div>
                  <p className="text-sm font-medium leading-none">{uploading ? 'Subiendo...' : 'Arrastrá fotos o hacé clic'}</p>
                  <p className="text-xs text-muted-foreground mt-1">JPG, PNG, WebP — hasta 10MB c/u</p>
                </div>
              </div>
              <Button variant="secondary" size="sm" className="h-8 shrink-0" disabled={uploading}>
                Seleccionar
              </Button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : photos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-muted-foreground border rounded-xl bg-muted/20">
                <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mb-3"><Image className="w-6 h-6 opacity-40" /></div>
                <p className="text-sm font-medium">Sin evidencias aún</p>
                <p className="text-xs mt-1">Agregá la primera foto para dejar constancia</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((entry, idx) => {
                  const photo = parsePhotoEntry(entry);
                  return (
                    <div key={idx} className="group relative aspect-square rounded-xl overflow-hidden border bg-muted">
                      <img src={photo.url} alt={`Evidencia ${idx + 1}`} loading="lazy" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      {/* Siempre visible en móvil, hover en desktop */}
                      <div className="absolute top-1.5 right-1.5 flex gap-1">
                        <button onClick={() => setPreview(photo.url)} className="h-7 w-7 rounded-full bg-black/70 text-white flex items-center justify-center backdrop-blur-sm hover:bg-black/80" aria-label="Ver grande">
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(idx)} className="h-7 w-7 rounded-full bg-destructive/90 text-white flex items-center justify-center hover:bg-destructive" aria-label="Eliminar">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {photo.uploadedAt && (
                        <div className="absolute bottom-1 left-1 right-1 bg-black/75 text-white text-[10px] px-2 py-1 rounded-md flex items-center gap-1">
                          <Calendar className="w-3 h-3 shrink-0" />
                          <span className="truncate">{formatPhotoDate(photo.uploadedAt)}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border-t bg-muted/20 px-6 py-3 flex justify-end gap-2 shrink-0">
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple onChange={(e) => e.target.files && uploadFiles(e.target.files)} className="hidden" />
            <Button variant="outline" size="sm" onClick={onClose} className="h-8">Cerrar</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Lightbox */}
      {preview && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setPreview(null)}>
          <button onClick={() => setPreview(null)} className="absolute top-4 right-4 h-9 w-9 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"><X className="h-5 w-5" /></button>
          <img src={preview} alt="Preview" className="max-w-full max-h-[85vh] rounded-xl shadow-2xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </>
  );
}

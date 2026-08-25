import { Upload, X, FileCheck } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface FileUploadProps {
  file: File | null;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
}

export function FileUpload({ file, onFileChange, onClear }: FileUploadProps) {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-5">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-3">
        <Upload size={12} />
        Comprobante adjunto
      </label>

      {file ? (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <FileCheck size={18} className="text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
            <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
          </div>
          <Button type="button" variant="ghost" size="icon-sm" onClick={onClear}
            className="h-8 w-8 text-muted-foreground hover:text-destructive flex-shrink-0">
            <X size={16} />
          </Button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-border/60 rounded-lg cursor-pointer hover:border-primary/40 hover:bg-muted/30 transition-all group">
          <div className="h-10 w-10 rounded-full bg-muted/50 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
            <Upload size={18} className="text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Subir archivo</span> o arrastrar aquí
            </p>
            <p className="text-xs text-muted-foreground/70 mt-0.5">PNG, JPG o PDF — máx. 10 MB</p>
          </div>
          <input onChange={onFileChange} className="hidden" type="file" accept=".png,.jpg,.jpeg,.pdf" />
        </label>
      )}
    </div>
  );
}

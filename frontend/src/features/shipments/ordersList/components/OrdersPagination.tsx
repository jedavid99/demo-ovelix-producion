import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface OrdersPaginationProps {
  currentPage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  totalFiltered: number;
  onPrevPage: () => void;
  onNextPage: () => void;
}

export function OrdersPagination({
  currentPage, totalPages, startIndex, endIndex, totalFiltered,
  onPrevPage, onNextPage,
}: OrdersPaginationProps) {
  if (totalFiltered === 0) return null;

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-card rounded-xl border border-border/60 shadow-sm">
      <p className="text-[10px] text-muted-foreground">
        Mostrando <span className="font-mono font-semibold">{startIndex}</span> a <span className="font-mono font-semibold">{endIndex}</span> de <span className="font-mono font-semibold">{totalFiltered}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="sm" onClick={onPrevPage} disabled={currentPage === 1} className="h-7 w-7 p-0">
          <ChevronLeft size={14} />
        </Button>
        <span className="text-[10px] font-mono font-semibold text-muted-foreground px-1.5">
          {currentPage}/{totalPages}
        </span>
        <Button variant="outline" size="sm" onClick={onNextPage} disabled={currentPage === totalPages} className="h-7 w-7 p-0">
          <ChevronRight size={14} />
        </Button>
      </div>
    </div>
  );
}

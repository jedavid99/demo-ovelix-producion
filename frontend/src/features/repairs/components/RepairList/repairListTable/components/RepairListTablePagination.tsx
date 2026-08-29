import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface RepairListTablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalFiltered: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

function getPageNumbers(currentPage: number, totalPages: number): number[] {
  const maxVisible = 5;
  if (totalPages <= maxVisible) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (currentPage <= 3) return [1, 2, 3, 4, 5];
  if (currentPage >= totalPages - 2) return Array.from({ length: 5 }, (_, i) => totalPages - 4 + i);
  return [currentPage - 2, currentPage - 1, currentPage, currentPage + 1, currentPage + 2];
}

export function RepairListTablePagination({ currentPage, totalPages, totalFiltered, pageSize, onPageChange }: RepairListTablePaginationProps) {
  if (totalPages <= 1) {
    return <div className="px-4 py-2.5 border-t text-[11px] text-muted-foreground">{totalFiltered} {totalFiltered === 1 ? 'resultado' : 'resultados'}</div>;
  }
  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(start + pageSize - 1, totalFiltered);
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-4 py-2.5 border-t bg-muted/20">
      <div className="text-[11px] text-muted-foreground">
        {start}–{end} de {totalFiltered}
      </div>
      <div className="flex items-center gap-1">
        <Button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} variant="outline" size="sm" className="h-7 w-7 p-0">
          <ChevronLeft size={14} />
        </Button>
        {getPageNumbers(currentPage, totalPages).map((page) => (
          <Button key={page} variant={currentPage === page ? 'default' : 'outline'} size="sm" className="h-7 min-w-7 px-0 text-xs" onClick={() => onPageChange(page)}>
            {page}
          </Button>
        ))}
        <Button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} variant="outline" size="sm" className="h-7 w-7 p-0">
          <ChevronRight size={14} />
        </Button>
      </div>
    </div>
  );
}

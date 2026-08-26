import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface ClientsPaginationProps {
  page: number;
  totalPages: number;
  totalFiltered: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export const ClientsPagination = ({ page, totalPages, totalFiltered, pageSize, onPageChange }: ClientsPaginationProps) => {
  if (totalPages <= 1) return <div className="px-1 py-2 text-xs text-muted-foreground">{totalFiltered} {totalFiltered === 1 ? 'ficha' : 'fichas'}</div>;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalFiltered);
  return (
    <div className="flex items-center justify-between mt-3 px-1">
      <span className="text-xs text-muted-foreground">{start}–{end} de {totalFiltered}</span>
      <div className="flex gap-1">
        <Button variant="outline" size="sm" className="h-7 w-7 p-0" disabled={page === 1} onClick={() => onPageChange(Math.max(1, page - 1))}><ChevronLeft size={14} /></Button>
        <span className="flex items-center px-2 text-xs text-muted-foreground tabular-nums">{page} / {totalPages}</span>
        <Button variant="outline" size="sm" className="h-7 w-7 p-0" disabled={page === totalPages} onClick={() => onPageChange(Math.min(totalPages, page + 1))}><ChevronRight size={14} /></Button>
      </div>
    </div>
  );
};

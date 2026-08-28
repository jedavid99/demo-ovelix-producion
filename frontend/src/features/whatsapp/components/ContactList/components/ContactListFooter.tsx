interface ContactListFooterProps {
  filteredCount: number;
  totalContacts: number;
  searchTerm: string;
  activeCount: number;
}

export function ContactListFooter({ filteredCount, totalContacts, searchTerm, activeCount }: ContactListFooterProps) {
  return (
    <div className="px-3 py-2 border-t bg-muted/20">
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{filteredCount} contactos{searchTerm && ' (filtrados)'}</span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
          {activeCount} activos
        </span>
      </div>
    </div>
  );
}

import React, { useRef, useEffect, useState } from 'react';
import { MessageSquare, Calendar, Search as SearchIcon } from 'lucide-react';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Badge } from '@/shared/components/ui/badge';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/lib/utils';
import { formatDate } from './chat/chat.utils';
import { MessageBubble } from './chat/MessageBubble';
import { EmptyChatState } from './chat/EmptyChatState';
import { ChatHeader } from './chat/ChatHeader';
import { FilterPanel } from './chat/FilterPanel';
import { AttachmentsBar } from './chat/AttachmentsBar';
import { QuickActionsToolbar } from './chat/QuickActionsToolbar';
import { ChatInput } from './chat/ChatInput';
import type { ChatAreaProps } from './chat/chat.types';

export type { ChatAreaProps };

export const ChatArea: React.FC<ChatAreaProps> = ({
  selectedContact,
  onBack,
  messages,
  onSendMessage,
  onSendAttachment,
  onRemoveAttachment,
  attachments,
  onDeleteMessage: _onDeleteMessage,
  onCopyMessage: _onCopyMessage,
  isTyping = false,
  contactStatus = 'offline',
  lastSeen,
  onSendCatalog,
  onRequestQuote,
  onSendServiceOrder,
  onSendOrder: _onSendOrder,
  onViewEvidences,
  onEditPhone,
  onLoadMoreMessages,
  hasMoreMessages = false,
  isLoadingMore = false,
  filterDate = null,
  filterKeyword = '',
  onFilterDateChange,
  onFilterKeywordChange,
  onClearFilters,
  loading = false,
}) => {
  const [inputText, setInputText] = useState('');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchDate, setSearchDate] = useState<Date | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [prevMessagesLength, setPrevMessagesLength] = useState(0);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (messages.length > prevMessagesLength && !isLoadingMore) {
      scrollToBottom();
    }
    setPrevMessagesLength(messages.length);
  }, [messages.length, isLoadingMore]);

  useEffect(() => {
    const scrollArea = scrollAreaRef.current;
    if (!scrollArea || !onLoadMoreMessages) return;

    const handleScroll = () => {
      if (isLoadingMore || !hasMoreMessages) return;
      const { scrollTop } = scrollArea;
      if (scrollTop < 50 && !isScrolling) {
        setIsScrolling(true);
        onLoadMoreMessages();
        setTimeout(() => setIsScrolling(false), 500);
      }
    };

    scrollArea.addEventListener('scroll', handleScroll);
    return () => scrollArea.removeEventListener('scroll', handleScroll);
  }, [onLoadMoreMessages, hasMoreMessages, isLoadingMore, isScrolling]);

  const handleSend = () => {
    if (inputText.trim() || attachments.length > 0) {
      if (inputText.trim()) {
        onSendMessage(inputText);
      }
      setInputText('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const type = file.type.startsWith('image/')
        ? 'image'
        : file.type === 'application/pdf'
        ? 'pdf'
        : file.type.startsWith('video/')
        ? 'video'
        : 'image';
      const preview = type === 'image' ? URL.createObjectURL(file) : '';
      onSendAttachment({ file, type, preview });
    }
  };

  const handleApplyFilters = () => {
    onFilterKeywordChange?.(searchKeyword);
    onFilterDateChange?.(searchDate);
    setShowFilterPanel(false);
  };

  const handleClearFilters = () => {
    setSearchKeyword('');
    setSearchDate(null);
    onFilterKeywordChange?.('');
    onFilterDateChange?.(null);
    setShowFilterPanel(false);
  };

  if (!selectedContact) {
    return <EmptyChatState />;
  }

  return (
    <div className="flex flex-col h-full bg-card">
      <ChatHeader
        selectedContact={selectedContact}
        contactStatus={contactStatus}
        lastSeen={lastSeen}
        onBack={onBack}
        filterDate={filterDate}
        filterKeyword={filterKeyword}
        showFilterPanel={showFilterPanel}
        onToggleFilter={() => setShowFilterPanel(!showFilterPanel)}
        onClearFilters={onClearFilters}
        onEditPhone={onEditPhone}
      />

      {showFilterPanel && (
        <FilterPanel
          searchKeyword={searchKeyword}
          searchDate={searchDate}
          onSearchKeywordChange={setSearchKeyword}
          onSearchDateChange={setSearchDate}
          onApply={handleApplyFilters}
          onClear={handleClearFilters}
        />
      )}

      {(filterDate || filterKeyword) && (
        <div className="px-3 py-2 border-b bg-muted/30 flex items-center gap-1.5 flex-wrap">
          {filterDate && (
            <Badge variant="secondary" className="text-xs gap-1 pr-1">
              <Calendar className="h-3 w-3" />
              {filterDate.toLocaleDateString('es-AR')}
            </Badge>
          )}
          {filterKeyword && (
            <Badge variant="secondary" className="text-xs gap-1 pr-1">
              <SearchIcon className="h-3 w-3" />
              {filterKeyword}
            </Badge>
          )}
          <span className="text-[11px] text-muted-foreground ml-1">
            {messages.length} filtrados
          </span>
        </div>
      )}

      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-2">
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex gap-3">
                <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center mb-3">
                <MessageSquare className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">Sin mensajes</p>
              <p className="text-xs text-muted-foreground mt-1">Envía el primer mensaje para comenzar</p>
            </div>
          ) : (
            messages.map((message, index) => (
              <MessageBubble
                key={message.id}
                message={message}
                showDate={index === 0 || formatDate(message.timestamp) !== formatDate(messages[index - 1].timestamp)}
              />
            ))
          )}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-card  border border-green-200/40 dark:border-green-800/30 rounded-2xl rounded-bl-sm p-3 shadow-sm">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-green-400/60 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="h-2 w-2 bg-green-400/60 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="h-2 w-2 bg-green-400/60 rounded-full animate-bounce"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {attachments.length > 0 && (
        <AttachmentsBar attachments={attachments} onRemove={onRemoveAttachment} />
      )}

      <QuickActionsToolbar
        onSendCatalog={onSendCatalog}
        onRequestQuote={onRequestQuote}
        onSendServiceOrder={onSendServiceOrder}
        onFileSelectClick={() => fileInputRef.current?.click()}
        onViewEvidences={onViewEvidences}
      />

      <ChatInput
        inputText={inputText}
        hasAttachments={attachments.length > 0}
        inputRef={inputRef}
        fileInputRef={fileInputRef}
        onInputChange={setInputText}
        onSend={handleSend}
        onKeyPress={handleKeyPress}
        onFileSelect={handleFileSelect}
        onFileButtonClick={() => fileInputRef.current?.click()}
      />
    </div>
  );
};
import { useMemo, useState, useEffect, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Box, Modal, IconButton, Typography, alpha, CircularProgress, InputBase } from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiMagnify } from '@mdi/js';
import { ChatroomStocksChatSentiments } from '@ef-workspace/shared-utility';
import { themeColors } from '../../../../theme/palette';
import ActiveChartBoxHeader from './ActiveChartBoxHeader';
import ActiveChartBoxCard from './ActiveChartBoxCard';
import { useChatboxModalStyles } from './ActiveChartBox.styles';

interface ChatboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatroomStocksChatSentiments[];
  isLoading?: boolean;
  onSelectFilter?: (value: string) => void;
  totalComments: number;
  displayedCount?: number;
  isBarFilterActive?: boolean;
  onClearBarFilter?: () => void;
  isOverrideActive?: boolean;
  onClearOverrideMessages?: () => void;
  isSearchActive?: boolean;
  isManualFilterActive?: boolean;
  onClearFilters?: () => void;
  isModal?: boolean;
  initialSearchQuery?: string;
}

const ChatboxModal = ({
  isOpen,
  onClose,
  messages,
  isLoading = false,
  onSelectFilter,
  totalComments,
  displayedCount,
  isBarFilterActive = false,
  onClearBarFilter,
  isOverrideActive = false,
  onClearOverrideMessages,
  isSearchActive = false,
  isManualFilterActive = false,
  onClearFilters,
  isModal = true,
  initialSearchQuery,
}: ChatboxModalProps) => {
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  // NEW: Sync with initialSearchQuery when modal opens
  useEffect(() => {
    if (isOpen && initialSearchQuery !== undefined) {
      setSearchQuery(initialSearchQuery);
    }
  }, [isOpen, initialSearchQuery]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Filter messages based on search query
  const filteredMessages = useMemo(() => {
    let result = messages;

    if (debouncedSearchQuery.trim()) {
      const lowerQuery = debouncedSearchQuery.toLowerCase();

      result = messages.filter(msg => {
        // Check Content (Message Text)
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const rawText = msg.message_text as any;
        if (rawText) {
          if (typeof rawText === 'string' && rawText.toLowerCase().includes(lowerQuery)) return true;
          if (typeof rawText === 'object') {
            if (rawText.content && typeof rawText.content === 'string' && rawText.content.toLowerCase().includes(lowerQuery)) return true;
            if (rawText.text_en && typeof rawText.text_en === 'string' && rawText.text_en.toLowerCase().includes(lowerQuery)) return true;
          }
        }

        // Check Author
        if (msg.message_author && msg.message_author.toLowerCase().includes(lowerQuery)) return true;

        // Check Source Name
        if (msg.source_name && msg.source_name.toLowerCase().includes(lowerQuery)) return true;

        return false;
      });
    }

    // Always sort descending by analyzed_at (newest first), same as the chatbox panel
    return [...result].sort(
      (a, b) =>
        new Date(b.analyzed_at || '').getTime() - new Date(a.analyzed_at || '').getTime()
    );
  }, [messages, debouncedSearchQuery]);

  const styles = useChatboxModalStyles();

  // Virtualize the list so opening the modal with thousands of comments is
  // instant (previously every card was rendered up-front).
  const parentRef = useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: filteredMessages.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 150,
    overscan: 5,
  });

  // The modal mounts its content on open; the scroll element can report 0
  // height on the first measure (no rows render and no resize event follows).
  // Re-measure after layout so the list appears.
  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => rowVirtualizer.measure());
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, filteredMessages.length]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setDebouncedSearchQuery('');
    onClearFilters?.();
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      aria-labelledby="chatbox-fullscreen-modal"
      sx={styles.overlay}
    >
      <Box sx={styles.modalContainer}>
        {/* Header */}
        <Box sx={styles.headerWrapper}>
          <Box sx={styles.headerInner}>
            <Box sx={styles.leftHeader}>
              <ActiveChartBoxHeader
                totalComments={totalComments}
                displayedCount={debouncedSearchQuery.trim() ? filteredMessages.length : displayedCount}
                onSelectFilter={onSelectFilter}
                isBarFilterActive={isBarFilterActive}
                onClearBarFilter={onClearBarFilter}
                isOverrideActive={isOverrideActive}
                onClearOverrideMessages={onClearOverrideMessages}
                isSearchActive={isSearchActive || Boolean(debouncedSearchQuery.trim())}
                isManualFilterActive={isManualFilterActive}
                onClearFilters={handleClearFilters}
                onFullscreen={undefined}
                isModal={isModal}
              />
            </Box>

            {/* Search Input - Centered */}
            <Box sx={styles.searchContainer}>
              <Icon path={mdiMagnify} size={0.8} color={alpha(themeColors.white, 0.5)} style={{ marginRight: '8px' }} />
              <InputBase
                placeholder="Search comments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={styles.searchInput}
              />
            </Box>

            <IconButton
              onClick={onClose}
              size="small"
              sx={styles.closeButton}
              aria-label="close"
            >
              <Icon path={mdiClose} size={0.75} />
            </IconButton>
          </Box>
        </Box>

        {/* Content */}
        <Box ref={parentRef} sx={styles.contentWrapper}>
          {isLoading ? (
            <Box sx={styles.loadingContainer}>
              <CircularProgress size={40} sx={{ color: themeColors.white }} />
            </Box>
          ) : filteredMessages.length > 0 ? (
            <div
              style={{
                height: `${rowVirtualizer.getTotalSize()}px`,
                width: '100%',
                position: 'relative',
              }}
            >
              {rowVirtualizer.getVirtualItems().map((virtualRow) => (
                <div
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={rowVirtualizer.measureElement}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <ActiveChartBoxCard
                    message={filteredMessages[virtualRow.index]}
                    isLast={virtualRow.index === filteredMessages.length - 1}
                    isModal={isModal}
                  />
                </div>
              ))}
            </div>
          ) : (
            <Box sx={styles.emptyContainer}>
              <Typography variant="body2">No comments matches your search</Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Modal>
  );
};

export default ChatboxModal;

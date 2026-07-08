import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Typography,
  LinearProgress,
} from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { formatDate } from '../../../../utils/formater/formatDate';

import { useVirtualizer } from '@tanstack/react-virtual';
import { generateDateArray } from '../../utils/dateUtils';
import { CardLayout } from '../../../../components/card-layout';
import ActiveChartBoxHeader from './ActiveChartBoxHeader';
import ActiveChartBoxCard from './ActiveChartBoxCard';
import ChatboxModal from './ChatboxModal';
import { useActiveChartBoxStyles } from './ActiveChartBox.styles';
import { themeColors } from '../../../../theme/palette';
import { ChatroomStocksChatSentiments } from '@ef-workspace/shared-utility';
import { useFilteredSentiment } from '../../../../api-hooks/chatroom-listening/useFilteredSentiment';

interface ActiveChartBoxProps {
  barFilterDate?: Date | null;
  barFilterType?: 'likes' | 'dislikes' | 'all' | null;
  onClearBarFilter?: () => void;
  activeFilters?: {
    countries: string[];
    platforms: string[];
    influencers: string[];
    chatRooms: string[];
    searchQuery?: string;
    searchTags?: string[];
  };
  stockId: number;
  startDate?: string;
  onLoadMore?: () => void;
  reactionFilter?: string;
  dateRange: { start: Date | null; end: Date | null };
  onDateRangeChange: (range: { start: Date | null; end: Date | null }) => void;
  timeFilter: string;
  overrideMessages?: ChatroomStocksChatSentiments[] | null;
  onClearOverrideMessages?: () => void;
  onFiltersChange?: (filters: any) => void;
}

const ActiveChartBox = ({
  barFilterDate,
  barFilterType,
  onClearBarFilter,
  activeFilters,
  stockId,
  startDate,
  reactionFilter,
  dateRange,
  onDateRangeChange,
  timeFilter,
  overrideMessages,
  onClearOverrideMessages,
  onFiltersChange,
}: ActiveChartBoxProps) => {
  const styles = useActiveChartBoxStyles();

  type FilterType =
    | 'date'
    | 'sentiment-negative'
    | 'sentiment-positive'
    | 'likes'
    | 'dislikes'
    | 'reshares'
    | null;

  const [filter, setFilter] = useState<FilterType>(null);
  const [localDateRange, setLocalDateRange] = useState<{ start: Date | null; end: Date | null }>({
    start: dateRange.start,
    end: dateRange.end
  });
  const [isDateModalOpen, setDateModalOpen] = useState(false);
  const [isFullscreenModalOpen, setFullscreenModalOpen] = useState(false);

  // Sync localDateRange when global dateRange change
  useEffect(() => {
    setLocalDateRange(dateRange);
  }, [dateRange]);

  // Fetch the SAME window the Sentiment Chart uses (full time-filter range or
  // the explicit custom range). Because the chart calls filtered-sentiment with
  // identical params, React Query serves both panels from ONE cached fetch.
  // A bar click no longer triggers its own fetch — the day's messages are
  // already in this window, so the bar filter is applied purely client-side
  // (see `displayedMessages`), which keeps bars and the chatbox in sync.
  const dates = useMemo(() => {
    if (!stockId) return [];

    let start: Date | null = null;
    let end: Date | null = null;

    if (dateRange.start && dateRange.end) {
      // Explicit range from the user -> honor it fully.
      start = dateRange.start;
      end = dateRange.end;
    } else if (startDate) {
      // Time-filter / lookback window (matches the chart's start).
      start = new Date(startDate);
      end = new Date();
    }

    if (!start || !end) return [];

    return generateDateArray(start, end);
  }, [stockId, dateRange.start, dateRange.end, startDate]);

  // Single source of truth: fetch the FULL window once from the external
  // filtered-sentiment API with NO server-side filters. All filtering
  // (sidebar, sentiment, reaction, likes/dislikes, bar-date, search) is then
  // applied client-side against this cached dataset, so switching filters is
  // instant and never triggers another slow external call.
  const { data: filteredApiData, isLoading: isFilteredLoading, isFetching } = useFilteredSentiment(
    stockId,
    dates,
    undefined, // no server-side filters -> one cached fetch per stock+window
    true, // includeMessages
    false, // includeKeywordSamples not needed for the comment list
    !!stockId && dates.length > 0
  );

  const handleFilterSelect = useCallback(
    (value: string) => {
      switch (value) {
        case 'Date':
          setFilter('date');
          setLocalDateRange(dateRange.start ? dateRange : {
            start: startDate ? new Date(startDate) : new Date(new Date().setDate(new Date().getDate() - 7)),
            end: new Date()
          });
          setDateModalOpen(true);
          break;
        case 'Sentiment Negative':
          setFilter('sentiment-negative');
          break;
        case 'Sentiment Positive':
          setFilter('sentiment-positive');
          break;
        case 'Likes':
          setFilter('likes');
          break;
        case 'Dislikes':
          setFilter('dislikes');
          break;
        case 'Reshares':
          setFilter('reshares');
          break;
        default:
          setFilter(null);
      }
    },
    [dateRange, startDate]
  );

  // Optimize: Memoize base messages separately from filtering
  const baseMessages = useMemo<ChatroomStocksChatSentiments[]>(() => {
    // 0. Override messages (e.g. from Word Cloud selection)
    if (overrideMessages && overrideMessages.length > 0) {
      return overrideMessages.map(msg => ({
        ...msg,
        // Ensure source_url is populated from available fields
        source_url: msg.source_url || (msg as any).url || (msg as any).link || (msg as any).main_source_url,
      }));
    }

    // The rich window fetched from the external filtered-sentiment API.
    if (filteredApiData && filteredApiData.date_results) {
      const items: ChatroomStocksChatSentiments[] = [];
      filteredApiData.date_results.forEach((result) => {
        if (result.messages) {
          result.messages.forEach(msg => {
            items.push({
              ...msg,
              stock_id: stockId,
              source_url: msg.source_url || msg.main_source_url,
              message_text: typeof msg.message_text === 'string' ? msg.message_text : JSON.stringify(msg.message_text),
              // Ensure we have properties needed for filtering
              count_likes: msg.count_likes,
              count_dislikes: msg.count_dislikes,
              count_shares: 0, // external API has no share count today
              analyzed_at: msg.analyzed_at
            } as unknown as ChatroomStocksChatSentiments);
          });
        }
      });
      return items;
    }

    return [];
  }, [filteredApiData, stockId, overrideMessages]);

  const displayedMessages = useMemo<ChatroomStocksChatSentiments[]>(() => {
    let items = [...baseMessages];

    // Client-side filtering
    // 1. Text Search / Tags
    if (activeFilters) {
      if (activeFilters.countries.length > 0) {
        items = items.filter((m) => activeFilters.countries.includes(m.country || ''));
      }
      if (activeFilters.platforms.length > 0) {
        items = items.filter((m) => activeFilters.platforms.includes(m.platform || ''));
      }
      if (activeFilters.influencers.length > 0) {
        items = items.filter((m) => activeFilters.influencers.includes(m.message_author || ''));
      }
      if (activeFilters.chatRooms.length > 0) {
        items = items.filter((m) => activeFilters.chatRooms.includes(m.source_name || ''));
      }

      const { searchQuery, searchTags } = activeFilters;
      if (searchQuery) {
        const lowerQuery = searchQuery.toLowerCase();
        items = items.filter((m) => {
          let content = '';
          try {
            const txt = m.message_text as any;
            content = typeof txt === 'string' ? txt : (txt?.text_en || txt?.content || JSON.stringify(txt));
          } catch { content = ''; }
          return content.toLowerCase().includes(lowerQuery) || (m.message_author || '').toLowerCase().includes(lowerQuery);
        });
      }
      if (searchTags && searchTags.length > 0) {
        items = items.filter(m => {
          let content = '';
          try {
            const txt = m.message_text as any;
            content = typeof txt === 'string' ? txt : (txt?.text_en || txt?.content || JSON.stringify(txt));
          } catch { content = ''; }
          const lowerContent = content.toLowerCase();
          return searchTags.some(tag => lowerContent.includes(tag.toLowerCase()));
        });
      }
    }

    // 2. Bar Filter (Specific Date from Chart)
    if (barFilterDate) {
      const filterDateStr = formatDate(barFilterDate, 'yyyy-MM-dd');
      items = items.filter((m) => {
        if (!m.analyzed_at) return false;
        // Optimization: simple string compare if format matches, else Date obj
        return m.analyzed_at.startsWith(filterDateStr);
      });

      if (barFilterType === 'likes') {
        items = items.filter(m => (m.count_likes || 0) > 0);
        items.sort((a, b) => (b.count_likes || 0) - (a.count_likes || 0));
      } else if (barFilterType === 'dislikes') {
        items = items.filter(m => (m.count_dislikes || 0) > 0);
        items.sort((a, b) => (b.count_dislikes || 0) - (a.count_dislikes || 0));
      }
      // If 'all', we usually just sort by date or keep default
      if (barFilterType === 'all') {
        items.sort((a, b) => new Date(b.analyzed_at || '').getTime() - new Date(a.analyzed_at || '').getTime());
      }
    }

    // 3. Manual Filter Dropdown
    if (filter === 'date' && dateRange.start && dateRange.end) {
      const start = dateRange.start.getTime();
      const end = dateRange.end.getTime();
      items = items.filter((m) => {
        const ts = new Date(m.analyzed_at || '').getTime();
        return !isNaN(ts) && ts >= start && ts <= end;
      });
    }

    if (filter === 'sentiment-negative') {
      items = items.filter((m) => (m.llm_sentiment_label || '').toLowerCase().includes('negative'));
    }
    if (filter === 'sentiment-positive') {
      items = items.filter((m) => (m.llm_sentiment_label || '').toLowerCase().includes('positive'));
    }

    // Reaction dropdown (All / Positive / Negative / Neutral) from the chart header.
    // Applied client-side against llm_sentiment_label so it filters the visible
    // comments regardless of whether the external API honours the sentiment param.
    // `includes` intentionally matches "strong_positive"/"strong_negative" too.
    if (reactionFilter && reactionFilter !== 'all') {
      const target = reactionFilter.toLowerCase();
      items = items.filter((m) =>
        (m.llm_sentiment_label || '').toLowerCase().includes(target)
      );
    }
    if (filter === 'likes') {
      items = items.filter((m) => (m.count_likes || 0) > 0).sort((a, b) => (b.count_likes || 0) - (a.count_likes || 0));
    }
    if (filter === 'dislikes') {
      items = items.filter((m) => (m.count_dislikes || 0) > 0).sort((a, b) => (b.count_dislikes || 0) - (a.count_dislikes || 0));
    }
    if (filter === 'reshares') {
      items = items.filter((m) => (m.count_shares || 0) > 0).sort((a, b) => (b.count_shares || 0) - (a.count_shares || 0));
    }

    // Default Sort: Date Descending if no other sort applied
    if (!filter && !barFilterType) {
      items.sort((a, b) => new Date(b.analyzed_at || '').getTime() - new Date(a.analyzed_at || '').getTime());
    }

    return items;
  }, [baseMessages, activeFilters, barFilterDate, barFilterType, filter, reactionFilter, dateRange]);

  const handleDateApply = () => {
    if (!localDateRange.start || !localDateRange.end) return;
    onDateRangeChange(localDateRange);
    setFilter('date');
    setDateModalOpen(false);
  };

  const handleDateClear = () => {
    onDateRangeChange({ start: null, end: null });
    setFilter(null);
    setDateModalOpen(false);
  };

  const handleClearSearch = useCallback(() => {
    if (onFiltersChange && activeFilters) {
      onFiltersChange({
        ...activeFilters,
        searchQuery: '',
        searchTags: [],
      });
    }
  }, [onFiltersChange, activeFilters]);

  const handleClearAllContextFilters = useCallback(() => {
    if (filter === 'date') {
      onDateRangeChange({ start: null, end: null });
    }

    setFilter(null);

    if (barFilterDate || barFilterType) {
      onClearBarFilter?.();
    }

    if (overrideMessages && overrideMessages.length > 0) {
      onClearOverrideMessages?.();
    }

    if (
      onFiltersChange &&
      activeFilters &&
      (activeFilters.searchQuery || (activeFilters.searchTags && activeFilters.searchTags.length > 0))
    ) {
      onFiltersChange({
        ...activeFilters,
        searchQuery: '',
        searchTags: [],
      });
    }
  }, [
    activeFilters,
    barFilterDate,
    barFilterType,
    filter,
    onClearBarFilter,
    onClearOverrideMessages,
    onDateRangeChange,
    onFiltersChange,
    overrideMessages,
  ]);

  const isSearchFilterActive = Boolean(
    activeFilters?.searchQuery ||
    (activeFilters?.searchTags && activeFilters.searchTags.length > 0)
  );

  // Header shows the full filtered total; the list reveals it page by page.
  const calculatedTotal = useMemo(() => displayedMessages.length, [displayedMessages.length]);

  const isLoadingFinal = isFilteredLoading && displayedMessages.length === 0;

  // --- Client-side reveal-on-scroll pagination ---
  // The external API returns the whole window at once, so we page through the
  // already-filtered result set locally: render PAGE_SIZE rows and reveal more
  // as the user scrolls. Paging always runs over the *filtered* list.
  const PAGE_SIZE = 50;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const pagedMessages = useMemo(
    () => displayedMessages.slice(0, visibleCount),
    [displayedMessages, visibleCount]
  );

  const hasMoreToReveal = visibleCount < displayedMessages.length;

  // --- Virtualization Setup ---
  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: pagedMessages.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 150, // Estimate row height
    overscan: 5,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  // Reset to the first page and scroll to top whenever the filtered set changes.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    parentRef.current?.scrollTo({ top: 0 });
  }, [displayedMessages]);

  // Reveal the next page when the user scrolls near the bottom.
  useEffect(() => {
    const lastItem = virtualItems[virtualItems.length - 1];
    if (!lastItem) return;
    if (lastItem.index >= pagedMessages.length - 1 && hasMoreToReveal) {
      setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, displayedMessages.length));
    }
  }, [virtualItems, pagedMessages.length, hasMoreToReveal, displayedMessages.length]);

  return (
    <CardLayout variant="black" sx={styles.container}>
      <ActiveChartBoxHeader
        totalComments={calculatedTotal}
        onSelectFilter={handleFilterSelect}
        isBarFilterActive={!!(barFilterDate && barFilterType)}
        onClearBarFilter={onClearBarFilter}
        isOverrideActive={!!(overrideMessages && overrideMessages.length > 0)}
        onClearOverrideMessages={onClearOverrideMessages}
        isSearchActive={isSearchFilterActive}
        onClearSearch={handleClearSearch}
        isManualFilterActive={!!filter}
        onClearFilters={handleClearAllContextFilters}
        onFullscreen={() => setFullscreenModalOpen(true)}
      />

      <Box
        ref={parentRef}
        sx={{ ...styles.contentContainer, minHeight: '400px' }}
      >
        {isFetching && !isLoadingFinal && (
          <LinearProgress sx={{ width: '100%', position: 'absolute', top: 0, zIndex: 1 }} />
        )}
        {isLoadingFinal ? (
          <Box sx={styles.loadingWrapper}>
            <CircularProgress
              size={40}
              thickness={4}
              sx={{ color: themeColors.lightBlue }}
            />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Loading messages...
            </Typography>
          </Box>
        ) : displayedMessages.length === 0 ? (
          <Box sx={styles.emptyContainer}>No messages available</Box>
        ) : (
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualItems.map((virtualRow) => (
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
                  message={pagedMessages[virtualRow.index]}
                  isLast={virtualRow.index === pagedMessages.length - 1}
                />
              </div>
            ))}
            {hasMoreToReveal && (
              <div
                style={{
                  position: 'absolute',
                  top: `${rowVirtualizer.getTotalSize()}px`,
                  width: '100%',
                  padding: '16px',
                  textAlign: 'center',
                }}
              >
                <Typography variant="body2" color="textSecondary">
                  Loading more… ({pagedMessages.length} of {displayedMessages.length})
                </Typography>
              </div>
            )}
          </div>
        )}
      </Box>

      <Dialog
        open={isDateModalOpen}
        onClose={() => setDateModalOpen(false)}
        PaperProps={{ sx: styles.dateDialogPaper }}
      >
        <CardLayout variant="black" sx={styles.dateDialogCard}>
          <DialogTitle sx={styles.dateDialogTitle}>
            Select date range
          </DialogTitle>
          <DialogContent sx={styles.dateDialogContent}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Start"
                value={localDateRange.start}
                onChange={(date: Date | null) =>
                  setLocalDateRange((prev) => ({ ...prev, start: date }))
                }
                slotProps={{
                  textField: {
                    sx: styles.dateTextField,
                    InputLabelProps: { shrink: true },
                  },
                }}
              />
              <DatePicker
                label="End"
                value={localDateRange.end}
                onChange={(date: Date | null) =>
                  setLocalDateRange((prev) => ({ ...prev, end: date }))
                }
                slotProps={{
                  textField: {
                    sx: styles.dateTextField,
                    InputLabelProps: { shrink: true },
                  },
                }}
              />
            </LocalizationProvider>
          </DialogContent>
          <DialogActions sx={styles.dateDialogActions}>
            <Button onClick={handleDateClear} color="inherit">
              Clear
            </Button>
            <Button
              onClick={handleDateApply}
              variant="contained"
              disabled={!localDateRange.start || !localDateRange.end}
            >
              Apply
            </Button>
          </DialogActions>
        </CardLayout>
      </Dialog>

      {/* Fullscreen Modal */}
      <ChatboxModal
        isOpen={isFullscreenModalOpen}
        onClose={() => setFullscreenModalOpen(false)}
        messages={displayedMessages}
        initialSearchQuery={activeFilters?.searchQuery}
        isLoading={isLoadingFinal}
        onSelectFilter={handleFilterSelect}
        totalComments={calculatedTotal}
        displayedCount={displayedMessages.length}
        isBarFilterActive={!!(barFilterDate && barFilterType)}
        onClearBarFilter={onClearBarFilter}
        isOverrideActive={!!(overrideMessages && overrideMessages.length > 0)}
        onClearOverrideMessages={onClearOverrideMessages}
        isSearchActive={isSearchFilterActive}
        isManualFilterActive={!!filter}
        onClearFilters={handleClearAllContextFilters}
      />
    </CardLayout>
  );
};

export default ActiveChartBox;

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
} from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { CardLayout } from '../../../../components/card-layout';
import ActiveChartBoxHeader from './ActiveChartBoxHeader';
import ActiveChartBoxCard from './ActiveChartBoxCard';
import { useActiveChartBoxStyles } from './ActiveChartBox.styles';
import { themeColors } from '../../../../theme/palette';
import { ChatroomStocksChatSentiments } from '@ef-workspace/shared-utility';
import { useFilteredSentiment } from '../../../../api-hooks/chatroom-listening/useFilteredSentiment';
import { useChatroomStocksNewsChat } from '../../../../api-hooks/chatroom-listening/useChatroomStocksNewsChat';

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
}

const ActiveChartBox = ({
  barFilterDate,
  barFilterType,
  onClearBarFilter,
  activeFilters,
  stockId,
  startDate,
  onLoadMore,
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
  const [dateRange, setDateRange] = useState<{
    start?: Date | null;
    end?: Date | null;
  }>({});
  const [isDateModalOpen, setDateModalOpen] = useState(false);

  // Pagination hook for main News Chat feed
  const {
    data: newsChatData = [],
    total: newsChatTotal,
    isLoading: isNewsChatLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isInitialLoading
  } = useChatroomStocksNewsChat(stockId);

  const scrollFetchTriggeredRef = useRef(false);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    // Only handle infinite scroll if we are NOT in a filtered view (bar filters or manual filters)
    // Actually, we could support pagination for filtered views too if backend supported it.
    // But for now, let's enable it whenever hasNextPage is true.
    const target = event.currentTarget;
    const distanceFromBottom =
      target.scrollHeight - target.scrollTop - target.clientHeight;

    if (
      distanceFromBottom < 100 &&
      hasNextPage &&
      !isFetchingNextPage &&
      !scrollFetchTriggeredRef.current
    ) {
      scrollFetchTriggeredRef.current = true;
      fetchNextPage();
    } else if (distanceFromBottom >= 150) {
      scrollFetchTriggeredRef.current = false;
    }
  };

  // Initialize dateRange from startDate prop if provided on mount
  useEffect(() => {
    if (startDate) {
      const start = new Date(startDate);
      if (!isNaN(start.getTime())) {
        setDateRange({ start, end: new Date() });
      }
    } else {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 7);
      setDateRange({ start, end });
    }
  }, [startDate]);

  // NEW: Filtered Sentiment Hook for optimized fetching when specific range/filters are active
  const dates = useMemo(() => {
    if (!stockId || !dateRange.start || !dateRange.end) return [];

    const dateArray: string[] = [];
    const currentDate = new Date(dateRange.start);
    const stopDate = new Date(dateRange.end);

    let safetyCounter = 0;
    while (currentDate <= stopDate && safetyCounter < 366) {
      dateArray.push(new Date(currentDate).toISOString().split('T')[0]);
      currentDate.setDate(currentDate.getDate() + 1);
      safetyCounter++;
    }
    return dateArray;
  }, [stockId, dateRange.start, dateRange.end]);


  const apiFilters = useMemo(() => activeFilters ? {
    source_names: activeFilters.chatRooms,
    platforms: activeFilters.platforms,
    influencers: activeFilters.influencers,
    countries: activeFilters.countries
  } : undefined, [activeFilters]);

  const { data: statsData, isLoading: isStatsLoading } = useFilteredSentiment(
    stockId,
    dates,
    apiFilters,
    false // includeMessages = false
  );

  const messageDates = useMemo(() => {
    if (barFilterDate) {
      return [new Date(barFilterDate).toISOString().split('T')[0]];
    }

    if (dates.length <= 14) return dates;
    return dates.slice(dates.length - 7);
  }, [dates, barFilterDate]);

  const { data: messagesData, isLoading: isMessagesLoading } = useFilteredSentiment(
    stockId,
    messageDates,
    apiFilters,
    true // includeMessages = true
  );

  const isFilteredLoading = isStatsLoading || isMessagesLoading;
  const filteredApiData = messagesData;

  const handleFilterSelect = useCallback(
    (value: string) => {
      if (onClearBarFilter) {
        onClearBarFilter();
      }

      switch (value) {
        case 'Date':
          setFilter('date');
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
    [onClearBarFilter]
  );

  const displayedMessages = useMemo<ChatroomStocksChatSentiments[]>(() => {
    // If ANY filter is active (bar filter, date filter, manual dropdown filter), use filteredApiData logic.
    // Otherwise, use the paginated newsChatData.
    const isAnyFilterActive = barFilterDate || barFilterType || filter ||
      (activeFilters && (
        activeFilters.countries.length > 0 ||
        activeFilters.platforms.length > 0 ||
        activeFilters.chatRooms.length > 0 ||
        activeFilters.influencers.length > 0 ||
        activeFilters.searchQuery ||
        (activeFilters.searchTags && activeFilters.searchTags.length > 0)
      ));

    if (!isAnyFilterActive) {
      // Map NewsChat to Sentiments type (same mapping as before, for compatibility)
      return newsChatData.map(msg => ({
        message_id: msg.message_id,
        stock_id: stockId,
        message_author: msg.username || 'Anonymous',
        message_text: msg.message_text,
        analyzed_at: msg.message_time,
        source_name: msg.source,
        count_likes: msg.likes_count,
        count_dislikes: msg.dislikes_count,
      } as ChatroomStocksChatSentiments));
    }

    let items: ChatroomStocksChatSentiments[] = [];

    if (filteredApiData && filteredApiData.date_results) {
      filteredApiData.date_results.forEach(result => {
        if (result.messages) {
          const mappedMessages = result.messages.map(msg => ({
            ...msg,
            stock_id: stockId,
            source_url: msg.main_source_url,
            message_text: typeof msg.message_text === 'string' ? msg.message_text : JSON.stringify(msg.message_text)
          } as unknown as ChatroomStocksChatSentiments));
          items.push(...mappedMessages);
        }
      });
    }

    items.sort((a, b) => new Date(b.analyzed_at || '').getTime() - new Date(a.analyzed_at || '').getTime());

    if (activeFilters) {
      if (activeFilters.countries.length > 0) {
        items = items.filter((m) =>
          activeFilters.countries.includes(m.country || '')
        );
      }
      if (activeFilters.platforms.length > 0) {
        items = items.filter((m) =>
          activeFilters.platforms.includes(m.platform || '')
        );
      }

      const hasChatRooms = activeFilters.chatRooms.length > 0;
      const hasInfluencers = activeFilters.influencers.length > 0;

      if (hasChatRooms || hasInfluencers) {
        items = items.filter(m => {
          const roomMatch = hasChatRooms && activeFilters.chatRooms.some(
            (room) =>
              (m.source_url && m.source_url.includes(room)) ||
              (m.source_name && m.source_name.includes(room))
          );
          const infMatch = hasInfluencers && activeFilters.influencers.includes(m.message_author || '');
          return roomMatch || infMatch;
        });
      }
    }

    if (activeFilters) {
      const { searchQuery, searchTags } = activeFilters;

      if (searchQuery) {
        const lowerQuery = searchQuery.toLowerCase();
        items = items.filter((m) => {
          let content = '';
          try {
            if (m.message_text) {
              if (typeof m.message_text === 'object') {
                const parsed = m.message_text as { text_en?: string; lang?: string; content?: string };
                content = parsed.text_en || parsed.content || '';
              } else if (typeof m.message_text === 'string') {
                const parsed = JSON.parse(m.message_text);
                content = parsed.text_en || parsed.content || m.message_text;
              }
            }
          } catch {
            content = typeof m.message_text === 'string' ? m.message_text : '';
          }
          return content.toLowerCase().includes(lowerQuery) ||
            (m.message_author || '').toLowerCase().includes(lowerQuery);
        });
      }

      if (searchTags && searchTags.length > 0) {
        items = items.filter(m => {
          let content = '';
          try {
            if (m.message_text) {
              if (typeof m.message_text === 'object') {
                const parsed = m.message_text as { text_en?: string; lang?: string; content?: string };
                content = parsed.text_en || parsed.content || '';
              } else if (typeof m.message_text === 'string') {
                const parsed = JSON.parse(m.message_text);
                content = parsed.text_en || parsed.content || m.message_text;
              }
            }
          } catch {
            content = typeof m.message_text === 'string' ? m.message_text : '';
          }
          const lowerContent = content.toLowerCase();
          return searchTags.some(tag => lowerContent.includes(tag.toLowerCase()));
        });
      }
    }

    if (barFilterDate && barFilterType) {
      const filterDate = new Date(barFilterDate);
      filterDate.setHours(0, 0, 0, 0);

      items = items.filter((m) => {
        if (!m.analyzed_at) return false;
        const messageDate = new Date(m.analyzed_at);
        messageDate.setHours(0, 0, 0, 0);
        return messageDate.getTime() === filterDate.getTime();
      });

      if (barFilterType === 'likes') {
        items = items.filter(m => (m.count_likes || 0) > 0);
        items.sort((a, b) => (b.count_likes || 0) - (a.count_likes || 0));
      } else if (barFilterType === 'dislikes') {
        items = items.filter(m => (m.count_dislikes || 0) > 0);
        items.sort((a, b) => (b.count_dislikes || 0) - (a.count_dislikes || 0));
      }
      return items;
    }

    if (filter === 'date' && dateRange.start && dateRange.end) {
      const start = dateRange.start.getTime();
      const end = dateRange.end.getTime();
      items = items.filter((m) => {
        const ts = new Date(m.analyzed_at || '').getTime();
        return !isNaN(ts) && ts >= start && ts <= end;
      });
    }

    if (filter === 'sentiment-negative') {
      items = items.filter((m) => {
        const label = (m.llm_sentiment_label || '').toLowerCase();
        return label.includes('negative');
      });
    }

    if (filter === 'sentiment-positive') {
      items = items.filter((m) => {
        const label = (m.llm_sentiment_label || '').toLowerCase();
        return label.includes('positive');
      });
    }

    if (filter === 'likes') {
      items = items
        .filter((m) => (m.count_likes || 0) > 0)
        .sort((a, b) => (b.count_likes || 0) - (a.count_likes || 0));
    }

    if (filter === 'dislikes') {
      items = items
        .filter((m) => (m.count_dislikes || 0) > 0)
        .sort((a, b) => (b.count_dislikes || 0) - (a.count_dislikes || 0));
    }

    if (filter === 'reshares') {
      items = items
        .filter((m) => (m.count_shares || 0) > 0)
        .sort((a, b) => (b.count_shares || 0) - (a.count_shares || 0));
    }

    return items;
  }, [barFilterDate, barFilterType, filter, dateRange, activeFilters, filteredApiData, newsChatData, stockId]);

  const handleDateApply = () => {
    if (!dateRange.start || !dateRange.end) return;
    setFilter('date');
    setDateModalOpen(false);
  };

  const handleDateClear = () => {
    setDateRange({});
    setFilter(null);
    setDateModalOpen(false);
  };

  const calculatedTotal = useMemo(() => {
    // If no filter, show newsChatTotal. 
    // Otherwise show total calculated from daily dates.
    const isAnyFilterActive = barFilterDate || barFilterType || filter ||
      (activeFilters && (
        activeFilters.countries.length > 0 ||
        activeFilters.platforms.length > 0 ||
        activeFilters.chatRooms.length > 0 ||
        activeFilters.influencers.length > 0 ||
        activeFilters.searchQuery ||
        (activeFilters.searchTags && activeFilters.searchTags.length > 0)
      ));

    if (!isAnyFilterActive) return newsChatTotal;

    if (!statsData || !statsData.date_results) return 0;
    return statsData.date_results.reduce((acc, curr) => acc + (curr.total_messages || 0), 0);
  }, [statsData, newsChatTotal, barFilterDate, barFilterType, filter, activeFilters]);

  const isLoadingFinal = isInitialLoading || (isFilteredLoading && displayedMessages.length === 0);

  return (
    <CardLayout variant="black" sx={styles.container}>
      <ActiveChartBoxHeader
        totalComments={calculatedTotal}
        onSelectFilter={handleFilterSelect}
        isBarFilterActive={!!(barFilterDate && barFilterType)}
        onClearBarFilter={onClearBarFilter}
      />

      <Box sx={{ ...styles.contentContainer, minHeight: '400px' }} onScroll={handleScroll}>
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
          <>
            {displayedMessages.map((message, index) => (
              <ActiveChartBoxCard
                key={message.message_id}
                message={message}
                isLast={index === displayedMessages.length - 1}
              />
            ))}
            {isFetchingNextPage && (
              <Box sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="textSecondary">
                  Loading more...
                </Typography>
              </Box>
            )}
          </>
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
                value={dateRange.start || null}
                onChange={(date: Date | null) =>
                  setDateRange((prev) => ({ ...prev, start: date }))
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
                value={dateRange.end || null}
                onChange={(date: Date | null) =>
                  setDateRange((prev) => ({ ...prev, end: date }))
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
              disabled={!dateRange.start || !dateRange.end}
            >
              Apply
            </Button>
          </DialogActions>
        </CardLayout>
      </Dialog>
    </CardLayout>
  );
};

export default ActiveChartBox;

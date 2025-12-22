import { useState, useCallback, useMemo } from 'react';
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
import { useEffect } from 'react';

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
  /* eslint-enable react-hooks/exhaustive-deps */
  const [dateRange, setDateRange] = useState<{
    start?: Date | null;
    end?: Date | null;
  }>({});
  const [isDateModalOpen, setDateModalOpen] = useState(false);

  // Initialize dateRange from startDate prop if provided on mount
  useEffect(() => {
    if (startDate) {
      // If startDate is a valid date string
      const start = new Date(startDate);
      if (!isNaN(start.getTime())) {
        setDateRange({ start, end: new Date() });
      }
    } else {
      // Default to last 7 days if no start date provided active chartbox should show something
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

    // Safety check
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

  // Optimize fetching:
  // 1. Fetch STATS (total counts) for the FULL range (without messages) -> Fast
  const { data: statsData, isLoading: isStatsLoading } = useFilteredSentiment(
    stockId,
    dates,
    apiFilters,
    false // includeMessages = false
  );

  // 2. Fetch MESSAGES for a RELEVANT subset -> Fast (avoids huge payload)
  const messageDates = useMemo(() => {
    // If a specific bar is clicked, fetch messages for THAT date only
    if (barFilterDate) {
      return [new Date(barFilterDate).toISOString().split('T')[0]];
    }

    // If specific date filter from modal is active, use that range (if small enough?)
    // For now, if "Active Chatbox" is just following the global chart range (which can be 6 months),
    // we limit to the recent 7 days to avoid freezing the browser.

    // If dates array is small, just fetch everything
    if (dates.length <= 14) return dates;

    // Otherwise, slice the last 7 days
    return dates.slice(dates.length - 7);
  }, [dates, barFilterDate]);

  const { data: messagesData, isLoading: isMessagesLoading } = useFilteredSentiment(
    stockId,
    messageDates,
    apiFilters,
    true // includeMessages = true
  );

  // Combine loading states
  const isFilteredLoading = isStatsLoading || isMessagesLoading;
  // Use statsData for totals, messagesData for content
  const filteredApiData = messagesData; // Temporarily map for existing logic to work partially, but we'll override totals below

  const handleFilterSelect = useCallback(
    (value: string) => {
      // Clear bar filter when manual filter is selected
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
    // Priority: Use filtered API data if available (e.g. from date range selection), otherwise default to empty or what we had
    let items: ChatroomStocksChatSentiments[] = [];

    if (filteredApiData && filteredApiData.date_results) {
      // Flatten messages from all date results
      filteredApiData.date_results.forEach(result => {
        if (result.messages) {
          // Map FilteredSentimentMessage to ChatroomStocksChatSentiments (shared type)
          // They are similar but we need to ensure compatibility
          const mappedMessages = result.messages.map(msg => ({
            ...msg,
            stock_id: stockId, // Add missing stock_id if needed
            source_url: msg.main_source_url, // Map main_source_url to source_url
            // message_text is string | object in new type, strict string in old type?
            // Old type expects string. If object, stringify it or take content.
            message_text: typeof msg.message_text === 'string' ? msg.message_text : JSON.stringify(msg.message_text)
          } as unknown as ChatroomStocksChatSentiments));
          items.push(...mappedMessages);
        }
      });
    }

    // Sort by analyzed_at descending (newest first)
    items.sort((a, b) => new Date(b.analyzed_at || '').getTime() - new Date(a.analyzed_at || '').getTime());

    // Priority 1: Apply Global filters (country, platform) AND (chatRooms OR influencers)
    if (activeFilters) {
      if (activeFilters.countries.length > 0) {
        items = items.filter((m) =>
          activeFilters.countries.includes(m.country || '')
        );
      }
      if (activeFilters.platforms.length > 0) {
        // Handle "Influencers" being in platforms?
        // Note: activeFilters.platforms comes from ChatRoomFilters.tsx.
        // It separates "Influencers" into the influencers array.
        // So activeFilters.platforms only contains REAL platforms.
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

          // Union Logic: Show message if it matches Source OR Author selection
          return roomMatch || infMatch;
        });
      }
    }

    // Priority 2: Dedicated Search Filter
    if (activeFilters) {
      const { searchQuery, searchTags } = activeFilters;

      // Filter by Search Query
      if (searchQuery) {
        const lowerQuery = searchQuery.toLowerCase();
        items = items.filter((m) => {
          // Parse message text to check content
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

      // Filter by Search Tags (Treat as additional OR keywords or required if selected)
      // Assumption: If tags are present, message must match at least one tag? 
      // Or tags are just "quick searches"?
      // Let's treat valid tags as required filters for now to narrow down results.
      if (searchTags && searchTags.length > 0) {
        items = items.filter(m => {
          // Simplified check: Does messge contain any of the tags?
          let content = '';
          try {
            // ... (same parsing logic, or we can pre-parse items map)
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

    // Priority 3: Bar filter (from SentimentChart bar clicks)
    if (barFilterDate && barFilterType) {
      // Normalize bar filter date to start of day for comparison
      const filterDate = new Date(barFilterDate);
      filterDate.setHours(0, 0, 0, 0);

      // Filter messages by date (same day) - use analyzed_at field
      items = items.filter((m) => {
        if (!m.analyzed_at) return false;
        const messageDate = new Date(m.analyzed_at);
        messageDate.setHours(0, 0, 0, 0);
        return messageDate.getTime() === filterDate.getTime();
      });

      // Filter and Sort by likes or dislikes based on filter type
      if (barFilterType === 'likes') {
        items = items.filter(m => (m.count_likes || 0) > 0); // FILTER logic
        items.sort((a, b) => (b.count_likes || 0) - (a.count_likes || 0));
      } else if (barFilterType === 'dislikes') {
        items = items.filter(m => (m.count_dislikes || 0) > 0); // FILTER logic
        items.sort((a, b) => (b.count_dislikes || 0) - (a.count_dislikes || 0));
      } else if (barFilterType === 'all') {
        // Show all messages for the date (already filtered by date above).
        // Just sort by most relevant? or default sort (analyzed_at desc)?
        // Default sort is already applied earlier (analyzed_at descending).
        // Maybe sort by likes for 'all' too as a secondary? Or just keep time?
        // Let's keep strict time sort for 'all' as it implies "show me everything".
      }

      return items;
    }

    // Priority 4: Manual filter (dropdown selection - if used)
    if (filter === 'date' && dateRange.start && dateRange.end) {
      const start = dateRange.start.getTime();
      const end = dateRange.end.getTime();
      items = items.filter((m) => {
        const ts = new Date(m.analyzed_at || '').getTime();
        return !isNaN(ts) && ts >= start && ts <= end;
      });
    }

    if (filter === 'sentiment-negative') {
      // Filter by llm_sentiment_label for negative sentiments
      items = items.filter((m) => {
        const label = (m.llm_sentiment_label || '').toLowerCase();
        return label.includes('negative');
      });
    }

    if (filter === 'sentiment-positive') {
      // Filter by llm_sentiment_label for positive sentiments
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
      // Use count_shares field
      items = items
        .filter((m) => (m.count_shares || 0) > 0)
        .sort((a, b) => (b.count_shares || 0) - (a.count_shares || 0));
    }

    return items;
  }, [barFilterDate, barFilterType, filter, dateRange, activeFilters, filteredApiData]);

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

  // Calculate total messages from the statsData.date_results to respect the date filter
  // The backend's root `total_messages` might return global count, so we sum the daily counts.
  const calculatedTotal = useMemo(() => {
    if (!statsData || !statsData.date_results) return 0;
    return statsData.date_results.reduce((acc, curr) => acc + (curr.total_messages || 0), 0);
  }, [statsData]);

  return (
    <CardLayout variant="black" sx={styles.container}>
      <ActiveChartBoxHeader
        totalComments={calculatedTotal}
        // displayedCount={displayedMessages.length} // Removed to show the Total for the period, not just loaded/displayed count (which might be partial)
        onSelectFilter={handleFilterSelect}
        isBarFilterActive={!!(barFilterDate && barFilterType)}
        onClearBarFilter={onClearBarFilter}
      />

      <Box sx={{ ...styles.contentContainer, minHeight: '400px' }}>
        {isFilteredLoading ? (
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
          displayedMessages.map((message, index) => (
            <ActiveChartBoxCard
              key={message.message_id}
              message={message}
              isLast={index === displayedMessages.length - 1}
            />
          ))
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

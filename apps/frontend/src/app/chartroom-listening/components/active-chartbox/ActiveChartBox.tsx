import { useMemo, useState, useCallback } from 'react';
import {
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useSearchParams } from 'react-router';
import { CardLayout } from '../../../../components/card-layout';
import ActiveChartBoxHeader from './ActiveChartBoxHeader';
import ActiveChartBoxCard from './ActiveChartBoxCard';
import { useActiveChartBoxStyles } from './ActiveChartBox.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useChatroomStocksChatSentiments } from '../../../../api-hooks/chatroom-listening/useChatroomStocksChatSentiments';
import { ChatroomStocksChatSentiments } from '@ef-workspace/shared-utility';

interface ActiveChartBoxProps {
  barFilterDate?: Date | null;
  barFilterType?: 'likes' | 'dislikes' | null;
  onClearBarFilter?: () => void;
  activeFilters?: {
    countries: string[];
    platforms: string[];
    chatRooms: string[];
  };
}

const ActiveChartBox = ({
  barFilterDate,
  barFilterType,
  onClearBarFilter,
  activeFilters,
}: ActiveChartBoxProps = {}) => {
  const styles = useActiveChartBoxStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';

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

  // Fetch portfolio stocks to get stockId from ticker
  const { data: portfolioStocks } = usePortfolioStocksDetails(1);

  // Find stockId from ticker, default to 1 for testing
  const stockId = useMemo<number>(() => {
    if (!ticker || !portfolioStocks || portfolioStocks.length === 0) {
      return 1; // Default stockId for testing
    }
    const stock = portfolioStocks.find(
      (s) => s.ticker?.toLowerCase() === ticker.toLowerCase()
    );
    return stock?.stock_id ?? 1; // Default to 1 if stock not found
  }, [ticker, portfolioStocks]);

  // Fetch chat sentiments from API
  const { data: chatMessages = [], isLoading } =
    useChatroomStocksChatSentiments(stockId);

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
    let items = [...chatMessages];

    // Priority 1: Bar filter (from SentimentChart bar clicks)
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

      // Sort by likes or dislikes based on filter type - use count_likes/count_dislikes
      if (barFilterType === 'likes') {
        items.sort((a, b) => (b.count_likes || 0) - (a.count_likes || 0));
      } else if (barFilterType === 'dislikes') {
        items.sort((a, b) => (b.count_dislikes || 0) - (a.count_dislikes || 0));
      }

      return items;
    }

    // Priority 2: Manual filter (dropdown selection)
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

    // Priority 3: Global filters (country, platform, chatroom)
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
      if (activeFilters.chatRooms.length > 0) {
        // Filter by source_url or source_name
        items = items.filter((m) =>
          activeFilters.chatRooms.some(
            (room) =>
              (m.source_url && m.source_url.includes(room)) ||
              (m.source_name && m.source_name.includes(room))
          )
        );
      }
    }

    return items;
  }, [chatMessages, barFilterDate, barFilterType, filter, dateRange, activeFilters]);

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

  return (
    <CardLayout variant="black" sx={styles.container}>
      <ActiveChartBoxHeader
        totalComments={chatMessages.length}
        displayedCount={displayedMessages.length}
        onSelectFilter={handleFilterSelect}
        isBarFilterActive={!!(barFilterDate && barFilterType)}
        onClearBarFilter={onClearBarFilter}
      />

      <Box sx={styles.contentContainer}>
        {isLoading ? (
          <Box sx={styles.loadingContainer}>Loading messages...</Box>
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

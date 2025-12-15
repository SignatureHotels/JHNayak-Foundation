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
import { useChatroomStocksNewsChat } from '../../../../api-hooks/chatroom-listening/useChatroomStocksNewsChat';
import { ChatroomStocksNewsChat } from '@ef-workspace/shared-utility';

interface ActiveChartBoxProps {
  barFilterDate?: Date | null;
  barFilterType?: 'likes' | 'dislikes' | null;
  onClearBarFilter?: () => void;
}

const ActiveChartBox = ({
  barFilterDate,
  barFilterType,
  onClearBarFilter,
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

  // Fetch chat messages from API
  const { data: chatMessages = [], isLoading } =
    useChatroomStocksNewsChat(stockId);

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

  const displayedMessages = useMemo<ChatroomStocksNewsChat[]>(() => {
    let items = [...chatMessages];

    // Priority 1: Bar filter (from SentimentChart bar clicks)
    if (barFilterDate && barFilterType) {
      // Normalize bar filter date to start of day for comparison
      const filterDate = new Date(barFilterDate);
      filterDate.setHours(0, 0, 0, 0);

      // Filter messages by date (same day)
      items = items.filter((m) => {
        if (!m.message_time) return false;
        const messageDate = new Date(m.message_time);
        messageDate.setHours(0, 0, 0, 0);
        return messageDate.getTime() === filterDate.getTime();
      });

      // Sort by likes or dislikes based on filter type
      if (barFilterType === 'likes') {
        items.sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0));
      } else if (barFilterType === 'dislikes') {
        items.sort((a, b) => (b.dislikes_count || 0) - (a.dislikes_count || 0));
      }

      return items;
    }

    // Priority 2: Manual filter (dropdown selection)
    if (filter === 'date' && dateRange.start && dateRange.end) {
      const start = dateRange.start.getTime();
      const end = dateRange.end.getTime();
      items = items.filter((m) => {
        const ts = new Date(m.message_time || '').getTime();
        return !isNaN(ts) && ts >= start && ts <= end;
      });
    }

    if (filter === 'sentiment-negative') {
      // No sentiment field available; keep all items (placeholder)
    }

    if (filter === 'sentiment-positive') {
      // No sentiment field available; keep all items (placeholder)
    }

    if (filter === 'likes') {
      items = items
        .filter((m) => (m.likes_count || 0) > 0)
        .sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0));
    }

    if (filter === 'dislikes') {
      items = items
        .filter((m) => (m.dislikes_count || 0) > 0)
        .sort((a, b) => (b.dislikes_count || 0) - (a.dislikes_count || 0));
    }

    if (filter === 'reshares') {
      // Reshares not provided by API; filter would be empty; keeping as sort fallback
      items = items
        .filter((m) => (m.likes_count || 0) > 0)
        .sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0));
    }

    return items;
  }, [chatMessages, barFilterDate, barFilterType, filter, dateRange]);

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

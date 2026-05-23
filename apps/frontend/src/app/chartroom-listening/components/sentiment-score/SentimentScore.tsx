import { useState, useEffect } from 'react';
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
import SentimentChart from './SentimentChart';
import FilterSection from '../filter-section/FilterSection';
import ChartModal from './ChartModal';
import { useSentimentScoreStyles } from './SentimentScore.styles';
import { useTechnicalIndicatorRSI } from '../../../../api-hooks/insights/useTechnicalIndicatorRSI';
import type { SessionSentimentOverlay } from './hooks/useSentimentChartData';

interface ChatRoomFilterState {
  countries: string[];
  platforms: string[];
  chatRooms: string[];
  influencers: string[];
}

interface SentimentScoreProps {
  onBarLikeClick?: (timestamp: string) => void;
  onBarDislikeClick?: (timestamp: string) => void;
  onBarAllClick?: (timestamp: string) => void;
  barFilterDate?: Date | null;
  barFilterType?: 'likes' | 'dislikes' | 'all' | null;
  activeFilters?: ChatRoomFilterState;
  stockId: number;
  timeFilter?: string;
  onTimeChange?: (filter: string) => void;
  reactionFilter?: string;
  onReactionChange?: (filter: string) => void;
  customDateRange?: { start: Date | null; end: Date | null };
  onCustomDateChange?: (range: {
    start: Date | null;
    end: Date | null;
  }) => void;
  ticker?: string;
}

const SentimentScore = ({
  onBarLikeClick,
  onBarDislikeClick,
  onBarAllClick,
  barFilterDate,
  barFilterType,
  activeFilters,
  stockId,
  timeFilter = 'last-week', // Default
  onTimeChange,
  reactionFilter = 'all', // Default
  onReactionChange,
  customDateRange,
  onCustomDateChange,
  ticker = '',
}: SentimentScoreProps) => {
  const styles = useSentimentScoreStyles();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isDateModalOpen, setDateModalOpen] = useState(false);
  const [sessionSentimentOverlay, setSessionSentimentOverlay] =
    useState<SessionSentimentOverlay>(['overall']);
  const [localDateRange, setLocalDateRange] = useState<{
    start: Date | null;
    end: Date | null;
  }>({
    start: customDateRange?.start || null,
    end: customDateRange?.end || null,
  });

  const { data: rsiData } = useTechnicalIndicatorRSI(ticker, '1min', 14, true);

  useEffect(() => {
    if (customDateRange) {
      setLocalDateRange(customDateRange);
    }
  }, [customDateRange]);

  const handleDateApply = () => {
    if (onCustomDateChange) {
      onCustomDateChange(localDateRange);
    }
    setDateModalOpen(false);
  };

  const handleDateClear = () => {
    if (onCustomDateChange) {
      onCustomDateChange({ start: null, end: null });
    }
    setDateModalOpen(false);
  };

  const latestRSI = rsiData && rsiData.length > 0 ? rsiData[0].rsi : undefined;

  return (
    <Box sx={styles.container}>
      <CardLayout variant="black" sx={styles.cardLayout}>
        <FilterSection
          onTimeChange={onTimeChange || (() => {})} // Handle optional
          onReactionChange={onReactionChange || (() => {})}
          onFullscreenClick={() => setIsModalOpen(true)}
          initialTimeFilter={timeFilter}
          initialReactionFilter={reactionFilter}
          rsiValue={latestRSI}
          sessionSentimentOverlay={sessionSentimentOverlay}
          onSessionSentimentOverlayChange={setSessionSentimentOverlay}
          customDateRange={customDateRange}
          onDateClick={() => {
            setLocalDateRange(customDateRange || { start: null, end: null });
            setDateModalOpen(true);
          }}
          onResetDate={handleDateClear}
        />
        <Box sx={styles.chartContainer}>
          <SentimentChart
            stockId={stockId}
            ticker={ticker}
            timeFilter={timeFilter}
            reactionFilter={reactionFilter}
            sessionSentimentOverlay={sessionSentimentOverlay}
            onBarLikeClick={onBarLikeClick}
            onBarDislikeClick={onBarDislikeClick}
            onBarAllClick={onBarAllClick}
            barFilterDate={barFilterDate}
            barFilterType={barFilterType}
            activeFilters={activeFilters}
            customDateRange={customDateRange}
          />
        </Box>
      </CardLayout>
      <ChartModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        stockId={stockId}
        ticker={ticker}
        timeFilter={timeFilter}
        reactionFilter={reactionFilter}
        customDateRange={customDateRange}
        onTimeChange={onTimeChange || (() => {})}
        onReactionChange={onReactionChange || (() => {})}
        activeFilters={activeFilters}
        rsiValue={latestRSI}
        sessionSentimentOverlay={sessionSentimentOverlay}
        onSessionSentimentOverlayChange={setSessionSentimentOverlay}
      />
      <Dialog
        open={isDateModalOpen}
        onClose={() => setDateModalOpen(false)}
        PaperProps={{
          sx: {
            backgroundColor: 'transparent',
            boxShadow: 'none',
            backgroundImage: 'none',
          },
        }}
      >
        <CardLayout
          variant="black"
          sx={{
            width: '400px',
            p: 3,
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <DialogTitle sx={{ color: '#fff', p: 0, mb: 3 }}>
            Select date range
          </DialogTitle>
          <DialogContent sx={{ p: 0, mb: 3, display: 'flex', gap: 2 }}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Start"
                value={localDateRange.start}
                onChange={(date: Date | null) =>
                  setLocalDateRange((prev) => ({ ...prev, start: date }))
                }
                slotProps={{
                  textField: {
                    sx: {
                      width: '100%',
                      '& .MuiInputBase-root': { color: '#fff' },
                      '& .MuiInputLabel-root': { color: '#888' },
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255,255,255,0.2)',
                      },
                    },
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
                    sx: {
                      width: '100%',
                      '& .MuiInputBase-root': { color: '#fff' },
                      '& .MuiInputLabel-root': { color: '#888' },
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255,255,255,0.2)',
                      },
                    },
                    InputLabelProps: { shrink: true },
                  },
                }}
              />
            </LocalizationProvider>
          </DialogContent>
          <DialogActions sx={{ p: 0 }}>
            <Button
              onClick={handleDateClear}
              color="inherit"
              sx={{ color: '#888' }}
            >
              Clear
            </Button>
            <Button
              onClick={handleDateApply}
              variant="contained"
              disabled={!localDateRange.start || !localDateRange.end}
              sx={{
                bgcolor: '#fff',
                color: '#000',
                '&:hover': { bgcolor: '#ddd' },
                '&.Mui-disabled': {
                  bgcolor: 'rgba(255,255,255,0.1)',
                  color: '#666',
                },
              }}
            >
              Apply
            </Button>
          </DialogActions>
        </CardLayout>
      </Dialog>
    </Box>
  );
};

export default SentimentScore;

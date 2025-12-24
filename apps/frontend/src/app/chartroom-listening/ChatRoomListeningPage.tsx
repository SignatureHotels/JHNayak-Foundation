import { lazy, Suspense, useState, useCallback, useEffect, useMemo } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import SectionHeader from './components/chatroom-header/ChatRoomHeader';
import { useChartRoomListeningStyles } from './ChatRoomListeningPage.styles';
import { useSearchParams } from 'react-router';
import { usePortfolioStocksDetails } from '../../api-hooks/portfolio/usePortfolioStocksDetails';
// Import getTimeRange
import { getTimeRange } from './utils/dateFilters';

// Lazy load components
const ChartRoomFilters = lazy(
  () => import('./components/chatroom-filters/ChatRoomFilters')
);
const SentimentScore = lazy(
  () => import('./components/sentiment-score/SentimentScore')
);
const ActiveChartBox = lazy(
  () => import('./components/active-chartbox/ActiveChartBox')
);
const Alerts = lazy(() => import('./components/alerts/Alerts'));
const WordCloud = lazy(() => import('./components/word-cloud/WordCloud'));
const AIChartBot = lazy(() => import('./components/ai-chatbot/AIChatBot'));

const ChartRoomListeningPage = () => {
  const styles = useChartRoomListeningStyles();

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // State for Chart Room Filters
  const [activeFilters, setActiveFilters] = useState<{
    countries: string[];
    platforms: string[];
    influencers: string[];
    chatRooms: string[];
    searchQuery?: string;
    searchTags?: string[];
  }>({
    countries: [],
    platforms: [],
    influencers: [],
    chatRooms: [],
    searchQuery: '',
    searchTags: [],
  });

  // State for time filter (lifted from SentimentScore)
  const [timeFilter, setTimeFilter] = useState<string>('last-month');

  // State for bar filter (from SentimentChart bar clicks)
  const [barFilterState, setBarFilterState] = useState<{
    date: Date | null;
    filterType: 'likes' | 'dislikes' | 'all' | null;
  }>({ date: null, filterType: null });

  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';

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

  // Handle bar like click
  const handleBarLikeClick = useCallback((timestamp: string) => {
    const date = new Date(timestamp);
    if (!isNaN(date.getTime())) {
      setBarFilterState({ date, filterType: 'likes' });
    }
  }, []);

  // Handle bar dislike click
  const handleBarDislikeClick = useCallback((timestamp: string) => {
    const date = new Date(timestamp);
    if (!isNaN(date.getTime())) {
      setBarFilterState({ date, filterType: 'dislikes' });
    }
  }, []);

  // Handle bar ALL click (new)
  const handleBarAllClick = useCallback((timestamp: string) => {
    const date = new Date(timestamp);
    if (!isNaN(date.getTime())) {
      setBarFilterState({ date, filterType: 'all' });
    }
  }, []);

  // Clear bar filter
  const handleClearBarFilter = useCallback(() => {
    setBarFilterState({ date: null, filterType: null });
  }, []);

  // State for data lookback window (default 90 days)
  const [lookbackDate, setLookbackDate] = useState<Date>(() => {
    const { startDate } = getTimeRange('last-month'); // Initialize with default timeFilter
    return new Date(startDate);
  });

  // Sync lookbackDate with timeFilter
  useEffect(() => {
    const { startDate } = getTimeRange(timeFilter);
    if (startDate) {
      setLookbackDate(new Date(startDate));
    }
  }, [timeFilter]);

  const handleLoadMore = useCallback(() => {
    setLookbackDate((prev) => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() - 90);
      return newDate;
    });
  }, []);

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <SectionHeader />
          <Box sx={styles.mainContent}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <ChartRoomFilters
                onFiltersChange={setActiveFilters}
                stockId={stockId}
                startDate={lookbackDate.toISOString()}
              />
            </Suspense>
            <Box sx={styles.rightContent}>
              <Box sx={styles.bottomRightContent}>
                <Box sx={styles.topRow}>
                  <Box sx={styles.leftColumn}>
                    <Suspense fallback={<LoadingFallbackComponents />}>
                      <SentimentScore
                        onBarLikeClick={handleBarLikeClick}
                        onBarDislikeClick={handleBarDislikeClick}
                        onBarAllClick={handleBarAllClick}
                        barFilterDate={barFilterState.date}
                        barFilterType={barFilterState.filterType}
                        activeFilters={activeFilters}
                        stockId={stockId}
                        timeFilter={timeFilter}
                        onTimeChange={setTimeFilter}
                      />
                    </Suspense>
                    <Suspense fallback={<LoadingFallbackComponents />}>
                      <WordCloud
                        stockId={stockId}
                        timeFilter={timeFilter}
                        activeFilters={activeFilters}
                      />
                    </Suspense>
                  </Box>
                  <Box sx={styles.rightColumn}>
                    <Suspense fallback={<LoadingFallbackComponents />}>
                      <ActiveChartBox
                        barFilterDate={barFilterState.date}
                        barFilterType={barFilterState.filterType}
                        onClearBarFilter={handleClearBarFilter}
                        activeFilters={activeFilters}
                        stockId={stockId}
                        startDate={lookbackDate.toISOString()}
                        onLoadMore={handleLoadMore}
                      />
                    </Suspense>
                    <Suspense fallback={<LoadingFallbackComponents />}>
                      <Alerts />
                    </Suspense>
                  </Box>
                </Box>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <AIChartBot />
                </Suspense>
              </Box>
            </Box>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default ChartRoomListeningPage;

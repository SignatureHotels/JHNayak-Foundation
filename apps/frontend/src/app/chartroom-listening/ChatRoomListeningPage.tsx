import { lazy, Suspense, useState, useCallback, useEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import SectionHeader from './components/chatroom-header/ChatRoomHeader';
import { useChartRoomListeningStyles } from './ChatRoomListeningPage.styles';
import { useStockFromTicker } from '../../hooks/useStockFromTicker';
// Import getTimeRange
import { getTimeRange } from './utils/dateFilters';
import { WordCloudWord } from './mock-data/word-cloud';
import type { ChatroomStocksChatSentiments } from '@ef-workspace/shared-utility';
import type { ChatRoomFilterState } from './components/chatroom-filters/ChatRoomFilters';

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
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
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
  const [timeFilter, setTimeFilter] = useState<string>('last-2-months');

  // State for bar filter (from SentimentChart bar clicks)
  const [barFilterState, setBarFilterState] = useState<{
    date: Date | null;
    filterType: 'likes' | 'dislikes' | 'all' | null;
  }>({ date: null, filterType: null });

  const [customDateRange, setCustomDateRange] = useState<{
    start: Date | null;
    end: Date | null;
  }>({ start: null, end: null });

  // Get stockId using the central hook
  const { stockId: resolvedStockId, providerTicker, stockData, isLoading } = useStockFromTicker();
  const stockId = resolvedStockId ?? 0;

  // Handle bar like click
  const handleBarLikeClick = useCallback((timestamp: string) => {
    const date = new Date(timestamp);
    if (!isNaN(date.getTime())) {
      setBarFilterState({ date, filterType: 'likes' });
      setSelectedWordMessages(null); // Clear word cloud selection to avoid conflict
    }
  }, []);

  // Handle bar dislike click
  const handleBarDislikeClick = useCallback((timestamp: string) => {
    const date = new Date(timestamp);
    if (!isNaN(date.getTime())) {
      setBarFilterState({ date, filterType: 'dislikes' });
      setSelectedWordMessages(null); // Clear word cloud selection
    }
  }, []);

  // Handle bar ALL click (new)
  const handleBarAllClick = useCallback((timestamp: string) => {
    const date = new Date(timestamp);
    if (!isNaN(date.getTime())) {
      setBarFilterState({ date, filterType: 'all' });
      setSelectedWordMessages(null); // Clear word cloud selection
    }
  }, []);

  // Clear bar filter
  const handleClearBarFilter = useCallback(() => {
    setBarFilterState({ date: null, filterType: null });
  }, []);

  // State for data lookback window (default 90 days)
  const [lookbackDate, setLookbackDate] = useState<Date>(() => {
    const { startDate } = getTimeRange('last-2-months'); // Initialize with default timeFilter
    return new Date(startDate);
  });

  // Sync lookbackDate with timeFilter
  useEffect(() => {
    if (timeFilter !== 'custom') {
      const { startDate } = getTimeRange(timeFilter);
      if (startDate) {
        setLookbackDate(new Date(startDate));
      }
      setCustomDateRange({ start: null, end: null });
    }
  }, [timeFilter]);

  const [reactionFilter, setReactionFilter] = useState<string>('all');

  const handleLoadMore = useCallback(() => {
    setLookbackDate((prev) => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() - 60);
      return newDate;
    });
  }, []);

  const [selectedWordMessages, setSelectedWordMessages] = useState<ChatroomStocksChatSentiments[] | null>(null);
  const [selectedAlertId, setSelectedAlertId] = useState<number | null>(null);

  const activeChartBoxRef = useRef<HTMLDivElement>(null);

  const handleWordClick = useCallback((word: WordCloudWord | string) => {
    // ... (existing helper logic same as before, no changes needed here but including for context if needed, truncating for brevity)
    // If the word object has sample_messages, use them
    if (typeof word !== 'string' && word.sample_messages && Array.isArray(word.sample_messages)) {
      setSelectedWordMessages(word.sample_messages);

      // Scroll to Active Chart Box
      setTimeout(() => {
        activeChartBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } else {
      // Fallback: just set search query if no messages attached (legacy behavior or no data)
      const text = typeof word === 'string' ? word : word.text;
      setActiveFilters(prev => ({
        ...prev,
        searchQuery: text
      }));
    }
  }, []);

  const handleClearOverrideMessages = useCallback(() => {
    setSelectedWordMessages(null);
  }, []);

  const handleCustomDateChange = useCallback((range: { start: Date | null; end: Date | null }) => {
    setCustomDateRange(range);
    if (range.start && range.end) {
      setTimeFilter('custom');
    } else {
      setTimeFilter('last-2-months');
    }
  }, []);

  const { ref: aiBotRef, inView: aiBotInView } = useInView({
    triggerOnce: true,
    rootMargin: '400px 0px',
  });

  const handleInfluencerClick = useCallback((name: string) => {
    setActiveFilters((prev) => ({
      ...prev,
      searchQuery: name,
    }));
    setSelectedWordMessages(null);

    // Scroll to Active Chart Box
    setTimeout(() => {
      activeChartBoxRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 100);
  }, []);

  const handleFiltersChange = useCallback((newFilters: ChatRoomFilterState) => {
    setActiveFilters(newFilters);
    setSelectedWordMessages(null); // Clear word cloud selection when filters change

    // Clear alert selection if search query is cleared
    if (!newFilters.searchQuery) {
      setSelectedAlertId(null);
    }
  }, []);

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <SectionHeader stockDetails={stockData} />
          <Box sx={styles.mainContent}>
            {isLoading || !stockId ? (
              <LoadingFallbackComponents />
            ) : (
              <>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <ChartRoomFilters
                    onFiltersChange={handleFiltersChange}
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
                            ticker={providerTicker}
                            timeFilter={timeFilter}
                            onTimeChange={setTimeFilter}
                            reactionFilter={reactionFilter}
                            onReactionChange={setReactionFilter}
                            customDateRange={customDateRange}
                            onCustomDateChange={handleCustomDateChange}
                          />
                        </Suspense>
                        <Suspense fallback={<LoadingFallbackComponents />}>
                          <WordCloud
                            stockId={stockId}
                            timeFilter={timeFilter}
                            activeFilters={activeFilters}
                            reactionFilter={reactionFilter}
                            barFilterDate={barFilterState.date}
                            barFilterType={barFilterState.filterType}
                            customDateRange={customDateRange}
                            onWordClick={handleWordClick}
                          />
                        </Suspense>
                      </Box>
                      <Box sx={styles.rightColumn}>
                        <Box ref={activeChartBoxRef}>
                          <Suspense fallback={<LoadingFallbackComponents />}>
                            <ActiveChartBox
                              barFilterDate={barFilterState.date}
                              barFilterType={barFilterState.filterType}
                              onClearBarFilter={handleClearBarFilter}
                              activeFilters={activeFilters}
                              stockId={stockId}
                              startDate={lookbackDate.toISOString()}
                              onLoadMore={handleLoadMore}
                              reactionFilter={reactionFilter}
                              dateRange={customDateRange}
                              onDateRangeChange={handleCustomDateChange}
                              timeFilter={timeFilter}
                              overrideMessages={selectedWordMessages}
                              onClearOverrideMessages={handleClearOverrideMessages}
                              onFiltersChange={handleFiltersChange}
                            />
                          </Suspense>
                        </Box>
                        <Suspense fallback={<LoadingFallbackComponents />}>
                          <Alerts
                            stockId={stockId}
                            timeFilter={timeFilter}
                            customDateRange={customDateRange}
                            onInfluencerClick={handleInfluencerClick}
                            selectedAlertId={selectedAlertId}
                            onAlertSelect={setSelectedAlertId}
                          />
                        </Suspense>
                      </Box>
                    </Box>

                  </Box>
                </Box>
              </>
            )}

          </Box>
          {/* Full Width Chatbot Section */}
          {stockId > 0 && (
            <div ref={aiBotRef} style={{ minHeight: '400px', width: '100%', marginTop: '24px' }}>
              {aiBotInView && (
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <AIChartBot stockId={stockId} />
                </Suspense>
              )}
            </div>
          )}
        </Box>

      </CommonContainer >
    </Box >
  );
};

export default ChartRoomListeningPage;

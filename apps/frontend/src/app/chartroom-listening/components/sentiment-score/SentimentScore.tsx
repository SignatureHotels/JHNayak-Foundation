import { useState, useMemo } from 'react';
import { Box } from '@mui/material';
import { useSearchParams } from 'react-router';
import { CardLayout } from '../../../../components/card-layout';
import SentimentChart from './SentimentChart';
import FilterSection from '../filter-section/FilterSection';
import ChartModal from './ChartModal';
import { useSentimentScoreStyles } from './SentimentScore.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';

interface ChatRoomFilterState {
  countries: string[];
  platforms: string[];
  chatRooms: string[];
}

interface SentimentScoreProps {
  onBarLikeClick?: (timestamp: string) => void;
  onBarDislikeClick?: (timestamp: string) => void;
  barFilterDate?: Date | null;
  barFilterType?: 'likes' | 'dislikes' | null;
  activeFilters?: ChatRoomFilterState;
}

const SentimentScore = ({
  onBarLikeClick,
  onBarDislikeClick,
  barFilterDate,
  barFilterType,
  activeFilters,
}: SentimentScoreProps) => {
  const styles = useSentimentScoreStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const [timeFilter, setTimeFilter] = useState<string>('last-week');
  const [reactionFilter, setReactionFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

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

  return (
    <Box sx={styles.container}>
      <CardLayout variant="black" sx={styles.cardLayout}>
        <FilterSection
          onTimeChange={setTimeFilter}
          onReactionChange={setReactionFilter}
          onFullscreenClick={() => setIsModalOpen(true)}
          initialTimeFilter={timeFilter}
          initialReactionFilter={reactionFilter}
        />
        <Box sx={styles.chartContainer}>
          <SentimentChart
            stockId={stockId}
            ticker={ticker}
            timeFilter={timeFilter}
            reactionFilter={reactionFilter}
            onBarLikeClick={onBarLikeClick}
            onBarDislikeClick={onBarDislikeClick}
            barFilterDate={barFilterDate}
            barFilterType={barFilterType}
            activeFilters={activeFilters}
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
        onTimeChange={setTimeFilter}
        onReactionChange={setReactionFilter}
        activeFilters={activeFilters}
      />
    </Box>
  );
};

export default SentimentScore;

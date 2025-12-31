import { useState } from 'react';
import { Box } from '@mui/material';
import { useSearchParams } from 'react-router';
import { CardLayout } from '../../../../components/card-layout';
import SentimentChart from './SentimentChart';
import FilterSection from '../filter-section/FilterSection';
import ChartModal from './ChartModal';
import { useSentimentScoreStyles } from './SentimentScore.styles';
import { useTechnicalIndicatorRSI } from '../../../../api-hooks/insights/useTechnicalIndicatorRSI';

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
}: SentimentScoreProps) => {
  const styles = useSentimentScoreStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  // Removed local timeFilter state
  const [reactionFilter, setReactionFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const { data: rsiData } = useTechnicalIndicatorRSI(
    ticker,
    '1min',
    14,
    true
  );

  const latestRSI = rsiData && rsiData.length > 0 ? rsiData[0].rsi : undefined;

  return (
    <Box sx={styles.container}>
      <CardLayout variant="black" sx={styles.cardLayout}>
        <FilterSection
          onTimeChange={onTimeChange || (() => { })} // Handle optional
          onReactionChange={setReactionFilter}
          onFullscreenClick={() => setIsModalOpen(true)}
          initialTimeFilter={timeFilter}
          initialReactionFilter={reactionFilter}
          rsiValue={latestRSI}
        />
        <Box sx={styles.chartContainer}>
          <SentimentChart
            stockId={stockId}
            ticker={ticker}
            timeFilter={timeFilter}
            reactionFilter={reactionFilter}
            onBarLikeClick={onBarLikeClick}
            onBarDislikeClick={onBarDislikeClick}
            onBarAllClick={onBarAllClick}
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
        onTimeChange={onTimeChange || (() => { })}
        onReactionChange={setReactionFilter}
        activeFilters={activeFilters}
        rsiValue={latestRSI}
      />
    </Box>
  );
};

export default SentimentScore;

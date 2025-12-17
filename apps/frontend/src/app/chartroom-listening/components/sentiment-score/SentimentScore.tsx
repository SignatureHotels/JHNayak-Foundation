import { useState } from 'react';
import { Box } from '@mui/material';
import { useSearchParams } from 'react-router';
import { CardLayout } from '../../../../components/card-layout';
import SentimentChart from './SentimentChart';
import FilterSection from '../filter-section/FilterSection';
import ChartModal from './ChartModal';
import { useSentimentScoreStyles } from './SentimentScore.styles';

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
  stockId: number;
}

const SentimentScore = ({
  onBarLikeClick,
  onBarDislikeClick,
  barFilterDate,
  barFilterType,
  activeFilters,
  stockId,
}: SentimentScoreProps) => {
  const styles = useSentimentScoreStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const [timeFilter, setTimeFilter] = useState<string>('last-week');
  const [reactionFilter, setReactionFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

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

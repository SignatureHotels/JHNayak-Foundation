import { useMemo } from 'react';
import { Box, LinearProgress } from '@mui/material';
import WordCloudHeader from './WordCloudHeader';
import WordCloudContent from './WordCloudContent';
import { useWordCloudStyles } from './WordCloud.styles';
import { useFilteredSentiment } from '../../../../api-hooks/chatroom-listening/useFilteredSentiment';
import { WordCloudWord } from '../../mock-data/word-cloud';
import { getTimeRange } from '../../utils/dateFilters';
import { generateDateArray } from '../../utils/dateUtils';

interface WordCloudProps {
  stockId: number;
  timeFilter: string;
  activeFilters?: {
    countries: string[];
    platforms: string[];
    influencers: string[];
    chatRooms: string[];
  };
  reactionFilter?: string;
  barFilterDate?: Date | null;
  barFilterType?: 'likes' | 'dislikes' | 'all' | null;
  customDateRange?: { start: Date | null; end: Date | null };
  onWordClick?: (word: WordCloudWord) => void;
}

const WordCloud = ({
  stockId,
  timeFilter,
  activeFilters,
  reactionFilter,
  barFilterDate,
  barFilterType,
  customDateRange,
  onWordClick
}: WordCloudProps) => {
  const styles = useWordCloudStyles();

  // Calculate dates based on timeFilter, barFilterDate, or customDateRange
  const dates = useMemo(() => {
    if (barFilterDate) {
      return [barFilterDate.toISOString().split('T')[0]];
    }

    let start: Date | null = null;
    let end: Date | null = null;

    if (customDateRange?.start && customDateRange?.end) {
      start = customDateRange.start;
      end = customDateRange.end;
    } else {
      const range = getTimeRange(timeFilter);
      if (range.startDate && range.endDate) {
        start = new Date(range.startDate);
        end = new Date(range.endDate);
      }
    }

    return generateDateArray(start, end);
  }, [timeFilter, barFilterDate, customDateRange]);

  const apiFilters = useMemo(() => activeFilters ? {
    source_names: (activeFilters.chatRooms && activeFilters.chatRooms.length > 0) ? activeFilters.chatRooms : undefined,
    platforms: activeFilters.platforms,
    influencers: activeFilters.influencers,
    countries: activeFilters.countries,
    sentiment: reactionFilter !== 'all' ? reactionFilter : undefined,
    engagement: (barFilterType === 'likes' || barFilterType === 'dislikes') ? barFilterType : undefined,
  } : undefined, [activeFilters, reactionFilter, barFilterType]);

  // Fetch filtered sentiment (aligned with ActiveChartBox for caching)
  const {
    data: filteredApiData,
    isLoading,
    isFetching,
  } = useFilteredSentiment(
    stockId,
    dates,
    apiFilters,
    false, // includeMessages: false keeps initial word cloud payload light
    true  // includeKeywordSamples: true
  );

  const wordCloudData = filteredApiData?.wordcloud || [];

  // Transform API data to WordCloudWord format
  const wordCloudWords: WordCloudWord[] = useMemo(() => {
    if (!wordCloudData || wordCloudData.length === 0) {
      return [];
    }

    // Available colors from theme palette
    const availableColors: Array<
      'white' | 'green' | 'red' | 'lightBlue' | 'warning' | 'textSecondary'
    > = ['white', 'green', 'red', 'lightBlue', 'warning', 'textSecondary'];


    const uniqueKeys = new Set<string>();
    const uniqueData: any[] = [];

    wordCloudData.forEach((item: any) => {
      const text = typeof item === 'string' ? item : (item.text || item.keyword || item.word || 'Unknown');
      if (text && text !== 'Unknown' && !uniqueKeys.has(text)) {
        uniqueKeys.add(text);
        uniqueData.push(item);
      }
    });

    // 1. Map to objects with correct weight
    const mappedWords = uniqueData.map((item: any, index: number) => {
      let text = 'Unknown';
      let weight = 0;
      let sample_messages: any[] = [];

      if (typeof item === 'string') {
        text = item;
        weight = 1; // Default
      } else {
        text = item.text || item.keyword || item.word || 'Unknown';
        sample_messages = item.sample_messages || [];
        // Use sample_messages length as the weight
        weight = sample_messages.length > 0 ? sample_messages.length : (item.count || item.weight || 1);
      }

      return {
        id: String(index),
        text: text,
        weight: weight,
        originalText: text,
        sample_messages
      };
    });

    // 2. Determine min and max weights for scaling
    const weights = mappedWords.map(w => w.weight);
    const maxWeight = Math.max(...weights);
    const minWeight = Math.min(...weights);

    // 3. Assign sizes based on weight relative to min/max
    return mappedWords.map((word, index) => {
      const minFontSize = 14;
      const maxFontSize = 32;

      let normalizedWeight = 0;
      if (maxWeight > minWeight) {
        normalizedWeight = (word.weight - minWeight) / (maxWeight - minWeight);
      } else {
        // If all weights are equal, show effectively as medium/large
        normalizedWeight = 0.5;
      }

      // Linear scale for font size
      const fontSize = Math.round(
        minFontSize + (maxFontSize - minFontSize) * normalizedWeight
      );

      let size: 'large' | 'medium' | 'small' = 'small';
      if (fontSize >= 26) size = 'large';
      else if (fontSize >= 20) size = 'medium';

      const colorIndex = index % availableColors.length;

      return {
        ...word,
        size,
        fontSize,
        color: availableColors[colorIndex]
      };
    })
      // FINAL STEP: SHUFFLE for "Zig Zag" random placement
      .map(value => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);
  }, [wordCloudData]);

  const handleCopy = () => {
    if (wordCloudWords.length > 0) {
      const textToCopy = wordCloudWords.map(w => w.text).join(', ');
      navigator.clipboard.writeText(textToCopy);
    }
  };

  return (
    <Box>
      <Box sx={styles.container}>
        <WordCloudHeader onCopy={handleCopy} />
        {isFetching && !isLoading && <LinearProgress sx={{ width: '100%', mb: 1 }} />}
        {isLoading ? (
          <Box sx={styles.loadingContainer}>Loading word cloud...</Box>
        ) : wordCloudWords.length === 0 ? (
          <Box sx={styles.emptyContainer}>No word cloud data available</Box>
        ) : (
          <WordCloudContent words={wordCloudWords} onWordClick={onWordClick} />
        )}
      </Box>
    </Box>
  );
};

export default WordCloud;

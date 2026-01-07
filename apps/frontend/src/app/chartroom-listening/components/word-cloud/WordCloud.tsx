import { useMemo } from 'react';
import { Box, LinearProgress } from '@mui/material';
import WordCloudHeader from './WordCloudHeader';
import WordCloudContent from './WordCloudContent';
import { useWordCloudStyles } from './WordCloud.styles';
import { useFilteredSentiment } from '../../../../api-hooks/chatroom-listening/useFilteredSentiment';
import { WordCloudWord } from '../../mock-data/word-cloud';
import { getTimeRange } from '../../utils/dateFilters';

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

    if (!start || !end) return [];

    const dateArray: string[] = [];
    const currentDate = new Date(start);
    const stopDate = new Date(end);
    let safetyCounter = 0;
    while (currentDate <= stopDate && safetyCounter < 366) {
      dateArray.push(new Date(currentDate).toISOString().split('T')[0]);
      currentDate.setDate(currentDate.getDate() + 1);
      safetyCounter++;
    }
    return dateArray;
  }, [timeFilter, barFilterDate, customDateRange]);

  const apiFilters = useMemo(() => activeFilters ? {
    source_names: (activeFilters.chatRooms && activeFilters.chatRooms.length > 0) ? activeFilters.chatRooms : undefined,
    platforms: activeFilters.platforms,
    influencers: activeFilters.influencers,
    countries: activeFilters.countries,
    sentiment: reactionFilter !== 'all' ? reactionFilter : undefined,
    engagement: (barFilterType === 'likes' || barFilterType === 'dislikes') ? barFilterType : undefined,
  } : undefined, [activeFilters, reactionFilter, barFilterType]);

  // Fetch filtered sentiment (with includeMessages=false for perf)
  const {
    data: filteredApiData,
    isLoading,
    isFetching,
  } = useFilteredSentiment(
    stockId,
    dates,
    apiFilters,
    true,
    true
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

    return uniqueData.map((item: any, index: number) => {
      // Safe mapping
      let text = 'Unknown';
      let weight = 0;
      let sample_messages: any[] = [];

      if (typeof item === 'string') {
        text = item;
        // If input is just a list of strings (no weights), assign a RANDOM fake weight
        // to simulate a word cloud distribution.
        weight = Math.floor(Math.random() * 100) + 1;
      } else {
        text = item.text || item.keyword || item.word || 'Unknown';
        weight = typeof item.weight === 'number' ? item.weight : (item.count || 0);
        sample_messages = item.sample_messages || [];
      }

      return {
        id: String(index),
        text: text,
        weight: weight,
        originalText: text,
        sample_messages // Pass sample messages
      };
    })
      .sort((a, b) => b.weight - a.weight) // Sort by weight first to determine rank-based size
      .map((word, index, all) => {
        const totalWords = all.length;

        // Calculate size based on rank
        const rankRatio = 1 - index / totalWords;
        const minFontSize = 14;
        const maxFontSize = 32;
        const fontSize = Math.round(
          minFontSize + (maxFontSize - minFontSize) * Math.pow(rankRatio, 0.7)
        );

        let size: 'large' | 'medium' | 'small' = 'small';
        if (fontSize >= 26) size = 'large';
        else if (fontSize >= 20) size = 'medium';

        // Assign color based on original index (or could be random too)
        // Let's keep it sequential based on rank for some order, shuffle will mix it up anyway
        const colorIndex = index % availableColors.length;

        return {
          ...word,
          size,
          fontSize, // Assigned based on "fake" or real weight rank
          color: availableColors[colorIndex]
        };
      })
      // FINAL STEP: SHUFFLE for "Zig Zag" random placement
      .map(value => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);
  }, [wordCloudData]);

  const handleCopy = () => {
    // Copy functionality can be implemented here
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

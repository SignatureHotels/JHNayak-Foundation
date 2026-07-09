import { useMemo } from 'react';
import { Box, LinearProgress } from '@mui/material';
import WordCloudHeader from './WordCloudHeader';
import WordCloudContent from './WordCloudContent';
import { useWordCloudStyles } from './WordCloud.styles';
import { useFilteredSentiment } from '../../../../api-hooks/chatroom-listening/useFilteredSentiment';
import { WordCloudWord } from '../../mock-data/word-cloud';
import { getTimeRange } from '../../utils/dateFilters';
import { generateDateArray } from '../../utils/dateUtils';
import { formatDate } from '../../../../utils/formater/formatDate';
import type { FilteredSentimentWordCloudItem } from '../../../../api/chatroom-listening/chatroom-listening';

interface WordCloudProps {
  stockId: number;
  timeFilter: string;
  activeFilters?: {
    countries: string[];
    platforms: string[];
    influencers: string[];
    chatRooms: string[];
    searchQuery?: string;
    searchTags?: string[];
  };
  reactionFilter?: string;
  barFilterDate?: Date | null;
  barFilterType?: 'likes' | 'dislikes' | 'all' | null;
  customDateRange?: { start: Date | null; end: Date | null };
  onWordClick?: (word: WordCloudWord) => void;
}

const WORD_COLORS: Array<WordCloudWord['color']> = [
  'white',
  'green',
  'red',
  'lightBlue',
  'warning',
  'textSecondary',
];

const MIN_FONT_SIZE = 14;
const MAX_FONT_SIZE = 32;

const WordCloud = ({
  stockId,
  timeFilter,
  activeFilters,
  barFilterDate,
  customDateRange,
  onWordClick,
}: WordCloudProps) => {
  const styles = useWordCloudStyles();

  // A single day when a chart bar is selected, otherwise the full time-filter /
  // custom range. The backend derives the word cloud for exactly these dates.
  const dates = useMemo(() => {
    if (barFilterDate) {
      return [formatDate(barFilterDate, 'yyyy-MM-dd')];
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
  }, [timeFilter, customDateRange, barFilterDate]);

  // Only the filters the external API actually supports (SentimentFilters).
  const apiFilters = useMemo(() => {
    if (!activeFilters) return undefined;
    const f = {
      source_names: activeFilters.chatRooms?.length
        ? activeFilters.chatRooms
        : undefined,
      platforms: activeFilters.platforms?.length
        ? activeFilters.platforms
        : undefined,
      influencers: activeFilters.influencers?.length
        ? activeFilters.influencers
        : undefined,
      countries: activeFilters.countries?.length
        ? activeFilters.countries
        : undefined,
    };
    return Object.values(f).some(Boolean) ? f : undefined;
  }, [activeFilters]);

  // include_keyword_samples -> real backend keywords with sample messages.
  // include_messages is off: the word cloud carries its own sample_messages.
  const {
    data: filteredApiData,
    isLoading,
    isFetching,
  } = useFilteredSentiment(stockId, dates, apiFilters, false, true);

  const wordCloudWords: WordCloudWord[] = useMemo(() => {
    const items = filteredApiData?.wordcloud ?? [];
    if (items.length === 0) return [];

    const search = (activeFilters?.searchQuery || '').trim().toLowerCase();

    // `message_count` is the true (uncapped) weight; sample_messages are capped
    // so they must NOT be used for sizing.
    const cleaned = items
      .filter((it): it is FilteredSentimentWordCloudItem => Boolean(it?.keyword))
      .filter((it) => !search || it.keyword.toLowerCase().includes(search))
      .map((it) => ({
        keyword: it.keyword,
        weight:
          it.message_count ??
          it.message_ids?.length ??
          it.sample_messages?.length ??
          1,
        sample_messages: it.sample_messages ?? [],
      }));

    if (cleaned.length === 0) return [];

    const weights = cleaned.map((w) => w.weight);
    const maxWeight = Math.max(...weights);
    const minWeight = Math.min(...weights);

    return cleaned
      .map((word, index) => {
        const normalizedWeight =
          maxWeight > minWeight
            ? (word.weight - minWeight) / (maxWeight - minWeight)
            : 0.5;

        const fontSize = Math.round(
          MIN_FONT_SIZE + (MAX_FONT_SIZE - MIN_FONT_SIZE) * normalizedWeight
        );

        let size: 'large' | 'medium' | 'small' = 'small';
        if (fontSize >= 26) size = 'large';
        else if (fontSize >= 20) size = 'medium';

        return {
          id: String(index),
          text: word.keyword,
          weight: word.weight,
          sample_messages: word.sample_messages,
          size,
          fontSize,
          color: WORD_COLORS[index % WORD_COLORS.length],
        };
      })
      // Shuffle for a cloud-like layout rather than a sorted list.
      .map((value) => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);
  }, [filteredApiData, activeFilters?.searchQuery]);

  const handleCopy = () => {
    if (wordCloudWords.length > 0) {
      const textToCopy = wordCloudWords.map((w) => w.text).join(', ');
      navigator.clipboard.writeText(textToCopy);
    }
  };

  return (
    <Box>
      <Box sx={styles.container}>
        <WordCloudHeader onCopy={handleCopy} />
        {isFetching && !isLoading && (
          <LinearProgress sx={{ width: '100%', mb: 1 }} />
        )}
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

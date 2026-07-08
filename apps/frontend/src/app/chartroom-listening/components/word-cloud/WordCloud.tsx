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

// Minimal English + finance-noise stopword list for client-side keyword extraction.
const STOPWORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'any', 'can', 'her',
  'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'now',
  'its', 'who', 'did', 'yes', 'she', 'too', 'use', 'that', 'this', 'with',
  'have', 'from', 'they', 'will', 'your', 'what', 'when', 'been', 'more', 'over',
  'such', 'than', 'them', 'then', 'were', 'into', 'only', 'some', 'also', 'just',
  'like', 'also', 'here', 'there', 'about', 'would', 'could', 'should', 'their',
  'which', 'these', 'those', 'after', 'before', 'while', 'being', 'because',
  'https', 'http', 'www', 'com', 'amp', 'via', 'per', 'inc', 'ltd', 'plc',
]);

const getMessageText = (msg: any): string => {
  const txt = msg?.message_text;
  if (typeof txt === 'string') return txt;
  if (txt && typeof txt === 'object') return txt.text_en || txt.content || '';
  return '';
};

const displayKeyword = (token: string): string =>
  token.startsWith('$')
    ? token.toUpperCase()
    : token.charAt(0).toUpperCase() + token.slice(1);

const WordCloud = ({
  stockId,
  timeFilter,
  activeFilters,
  reactionFilter,
  barFilterDate,
  barFilterType,
  customDateRange,
  onWordClick,
}: WordCloudProps) => {
  const styles = useWordCloudStyles();

  // Same window as the chart & chatbox (full range, NOT a single day for bar
  // clicks) so this fetch shares ONE React Query cache entry with them. The
  // bar-date is applied client-side below, exactly like the chatbox.
  const dates = useMemo(() => {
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
  }, [timeFilter, customDateRange]);

  // Identical params to the chart/chatbox -> one shared fetch, no server-side
  // filters. All filtering happens client-side against the same messages.
  const {
    data: filteredApiData,
    isLoading,
    isFetching,
  } = useFilteredSentiment(
    stockId,
    dates,
    undefined,
    true, // includeMessages -> keywords derived from real messages
    false
  );

  // Flatten every message in the window (same source the chatbox uses).
  const baseMessages = useMemo<any[]>(() => {
    if (!filteredApiData?.date_results) return [];
    const items: any[] = [];
    filteredApiData.date_results.forEach((result: any) => {
      if (Array.isArray(result.messages)) {
        result.messages.forEach((m: any) => items.push(m));
      }
    });
    return items;
  }, [filteredApiData]);

  // Client-side predicate — the SAME filters the bars & chatbox apply.
  const filteredMessages = useMemo<any[]>(() => {
    const search = (activeFilters?.searchQuery || '').toLowerCase();
    const barDateStr = barFilterDate
      ? formatDate(barFilterDate, 'yyyy-MM-dd')
      : null;

    return baseMessages.filter((m) => {
      if (activeFilters) {
        if (
          activeFilters.countries.length > 0 &&
          !activeFilters.countries.includes(m.country || '')
        )
          return false;
        if (
          activeFilters.platforms.length > 0 &&
          !activeFilters.platforms.includes(m.platform || '')
        )
          return false;
        if (
          activeFilters.influencers.length > 0 &&
          !activeFilters.influencers.includes(m.message_author || '')
        )
          return false;
        if (
          activeFilters.chatRooms.length > 0 &&
          !activeFilters.chatRooms.includes(m.source_name || '')
        )
          return false;
      }
      if (reactionFilter && reactionFilter !== 'all') {
        if (
          !(m.llm_sentiment_label || '')
            .toLowerCase()
            .includes(reactionFilter.toLowerCase())
        )
          return false;
      }
      if (barDateStr) {
        if (!m.analyzed_at || !m.analyzed_at.startsWith(barDateStr)) return false;
        if (barFilterType === 'likes' && !((m.count_likes || 0) > 0)) return false;
        if (barFilterType === 'dislikes' && !((m.count_dislikes || 0) > 0))
          return false;
      }
      if (search) {
        const content = getMessageText(m).toLowerCase();
        if (
          !content.includes(search) &&
          !(m.message_author || '').toLowerCase().includes(search)
        )
          return false;
      }
      return true;
    });
  }, [baseMessages, activeFilters, reactionFilter, barFilterDate, barFilterType]);

  // Extract keywords (document frequency) from the filtered messages, keeping
  // the matching messages so a word click drills into the same subset.
  const keywords = useMemo(() => {
    const freq = new Map<string, { count: number; msgs: any[] }>();

    filteredMessages.forEach((m) => {
      const tokens = getMessageText(m).toLowerCase().match(/[a-z0-9$&]+/g) || [];
      const seen = new Set<string>();
      tokens.forEach((tok) => {
        if (tok.length < 3) return;
        if (STOPWORDS.has(tok)) return;
        if (/^\d+$/.test(tok)) return;
        if (seen.has(tok)) return; // count once per message (document frequency)
        seen.add(tok);
        const entry = freq.get(tok) || { count: 0, msgs: [] };
        entry.count += 1;
        if (entry.msgs.length < 50) entry.msgs.push(m);
        freq.set(tok, entry);
      });
    });

    return Array.from(freq.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 40)
      .map(([token, entry]) => ({
        text: displayKeyword(token),
        weight: entry.count,
        sample_messages: entry.msgs,
      }));
  }, [filteredMessages]);

  // Map to display words (size/color/shuffle) — unchanged presentation logic.
  const wordCloudWords: WordCloudWord[] = useMemo(() => {
    if (keywords.length === 0) return [];

    const availableColors: Array<
      'white' | 'green' | 'red' | 'lightBlue' | 'warning' | 'textSecondary'
    > = ['white', 'green', 'red', 'lightBlue', 'warning', 'textSecondary'];

    const weights = keywords.map((w) => w.weight);
    const maxWeight = Math.max(...weights);
    const minWeight = Math.min(...weights);

    return keywords
      .map((word, index) => {
        const minFontSize = 14;
        const maxFontSize = 32;

        let normalizedWeight = 0.5;
        if (maxWeight > minWeight) {
          normalizedWeight = (word.weight - minWeight) / (maxWeight - minWeight);
        }

        const fontSize = Math.round(
          minFontSize + (maxFontSize - minFontSize) * normalizedWeight
        );

        let size: 'large' | 'medium' | 'small' = 'small';
        if (fontSize >= 26) size = 'large';
        else if (fontSize >= 20) size = 'medium';

        return {
          id: String(index),
          text: word.text,
          weight: word.weight,
          sample_messages: word.sample_messages,
          size,
          fontSize,
          color: availableColors[index % availableColors.length],
        };
      })
      .map((value) => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);
  }, [keywords]);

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

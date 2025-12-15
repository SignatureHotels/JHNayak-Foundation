import { useMemo } from 'react';
import { Box } from '@mui/material';
import { useSearchParams } from 'react-router';
import { CardLayout } from '../../../../components/card-layout';
import WordCloudHeader from './WordCloudHeader';
import WordCloudContent from './WordCloudContent';
import { useWordCloudStyles } from './WordCloud.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useStocksWordCloudMetrics } from '../../../../api-hooks/chatroom-listening/useStocksWordCloudMetrics';
import { WordCloudWord } from '../../mock-data/word-cloud';

const WordCloud = () => {
  const styles = useWordCloudStyles();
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

  // Fetch word cloud metrics with in-view fetching
  const {
    data: wordCloudMetrics = [],
    isLoading,
    ref,
  } = useStocksWordCloudMetrics(stockId, true);

  // Transform API data to WordCloudWord format
  const wordCloudWords: WordCloudWord[] = useMemo(() => {
    if (!wordCloudMetrics || wordCloudMetrics.length === 0) {
      return [];
    }

    // Available colors from theme palette
    const availableColors: Array<
      'white' | 'green' | 'red' | 'lightBlue' | 'warning' | 'textSecondary'
    > = ['white', 'green', 'red', 'lightBlue', 'warning', 'textSecondary'];

    // Step 1: Filter and map metrics, calculate weights
    const metricsWithWeights = wordCloudMetrics
      .filter((metric) => metric.keyword && metric.keyword.trim().length > 0)
      .filter((metric) => {
        const ts =
          (metric as { analyzed_at?: string | null }).analyzed_at ||
          metric.recorded_at;
        if (!ts) return false;
        const analyzedDate = new Date(ts);
        if (isNaN(analyzedDate.getTime())) return false;
        const twoDaysAgo = new Date();
        twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
        return analyzedDate >= twoDaysAgo;
      })
      .map((metric) => {
        const keyword = metric.keyword || '';
        const positivePercent = metric.positive_reaction_percent ?? 0;
        const negativePercent = metric.negative_reaction_percent ?? 0;
        const totalPercent = positivePercent + negativePercent;

        return {
          id: String(metric.word_id),
          text: keyword.toLowerCase().trim(), // Normalize for deduplication
          originalText: keyword, // Keep original for display
          positivePercent,
          negativePercent,
          totalPercent,
          weight: totalPercent,
        };
      });

    // Step 2: Deduplicate - keep the word with highest weight for each unique keyword
    const uniqueWordsMap = new Map<string, (typeof metricsWithWeights)[0]>();
    metricsWithWeights.forEach((metric) => {
      const existing = uniqueWordsMap.get(metric.text);
      if (!existing || metric.weight > existing.weight) {
        uniqueWordsMap.set(metric.text, metric);
      }
    });

    // Step 3: Convert to array, sort by weight descending
    const uniqueWords = Array.from(uniqueWordsMap.values()).sort(
      (a, b) => b.weight - a.weight
    );

    // Step 4: Assign unique sizes based on rank (keep sizes tied to weight)
    const wordsWithSizes = uniqueWords.map((word, index) => {
      const totalWords = uniqueWords.length;

      // Calculate unique font size based on rank (larger words for higher rank)
      // Use a wider size range for more variation: 14px (smallest) to 32px (largest)
      // Use inverse rank to ensure top words are larger
      const rankRatio = 1 - index / totalWords; // 1.0 for first word, 0.0 for last
      const minFontSize = 14; // Smallest size
      const maxFontSize = 32; // Largest size
      // Use a non-linear scale for better visual distinction
      const fontSize = Math.round(
        minFontSize + (maxFontSize - minFontSize) * Math.pow(rankRatio, 0.7)
      );

      // Assign size category for compatibility (but we'll use fontSize directly)
      let size: 'large' | 'medium' | 'small';
      if (fontSize >= 26) {
        size = 'large';
      } else if (fontSize >= 20) {
        size = 'medium';
      } else {
        size = 'small';
      }

      return {
        id: word.id,
        text: word.originalText, // Use original text for display
        size,
        fontSize, // Unique font size for each word (in pixels)
        weight: word.weight,
        originalIndex: index, // Keep track of original rank for reference
      };
    });

    // Step 5: Shuffle the array to create random/zig-zag placement
    // Use Fisher-Yates shuffle algorithm to randomize positions
    const shuffledWords = [...wordsWithSizes];
    for (let i = shuffledWords.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledWords[i], shuffledWords[j]] = [
        shuffledWords[j],
        shuffledWords[i],
      ];
    }

    // Step 6: Assign colors based on shuffled index (for visual variety)
    return shuffledWords.map((word, index) => {
      // Cycle through colors for visual variety (ensures multiple colors are used)
      const colorIndex = index % availableColors.length;
      const color = availableColors[colorIndex];

      return {
        id: word.id,
        text: word.text,
        size: word.size,
        fontSize: word.fontSize, // Keep the same size assigned by weight
        weight: word.weight,
        color,
      };
    });
  }, [wordCloudMetrics]);

  const handleCopy = () => {
    // Copy functionality can be implemented here
    // TODO: Implement copy functionality
  };

  return (
    <Box ref={ref}>
      <CardLayout variant="black" sx={styles.container}>
        <WordCloudHeader onCopy={handleCopy} />
        {isLoading ? (
          <Box sx={styles.loadingContainer}>Loading word cloud...</Box>
        ) : wordCloudWords.length === 0 ? (
          <Box sx={styles.emptyContainer}>No word cloud data available</Box>
        ) : (
          <WordCloudContent words={wordCloudWords} />
        )}
      </CardLayout>
    </Box>
  );
};

export default WordCloud;

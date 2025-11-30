import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import Icon from '@mdi/react';
import { mdiNewspaper } from '@mdi/js';
import { NewsCard } from './';
import { useNewsStyles } from './News.styles';
import { NewsData } from '../../utils/types';
import { usePortfolioNews } from '../../../../api-hooks/portfolio/usePortfolioNews';
import { useMemo } from 'react';
import { LoadingFallbackComponents } from '../../../../components';

// Helper function to map sentiment_label to trend
const mapSentimentToTrend = (
  sentimentLabel?: string
): 'positive' | 'negative' | 'neutral' => {
  if (!sentimentLabel) return 'neutral';
  const lower = sentimentLabel.toLowerCase();
  if (lower.includes('positive') || lower.includes('bullish')) {
    return 'positive';
  }
  if (lower.includes('negative') || lower.includes('bearish')) {
    return 'negative';
  }
  return 'neutral';
};

const News = () => {
  const styles = useNewsStyles();
  const { data: portfolioNews, isLoading, error } = usePortfolioNews(1);

  // Map API response to NewsData format and sort by date (newest first)
  const newsData = useMemo<NewsData[]>(() => {
    if (!portfolioNews || !Array.isArray(portfolioNews)) {
      return [];
    }
    return portfolioNews
      .map((item) => ({
        title: item.headline || '',
        source: item.source || '',
        date: new Date(item.published_date || item.created_at || ''),
        trend: mapSentimentToTrend(item.sentiment_label),
        url: item.url || undefined,
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime()); // Sort by date descending (newest first)
  }, [portfolioNews]);

  if (isLoading) {
    return (
      <CardLayout height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              News
            </Typography>
          </Stack>
          <LoadingFallbackComponents />
        </Box>
      </CardLayout>
    );
  }

  if (error) {
    return (
      <CardLayout height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              News
            </Typography>
          </Stack>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: 2,
            }}
          >
            <Typography variant="body2" color="error">
              Failed to load news
            </Typography>
          </Box>
        </Box>
      </CardLayout>
    );
  }

  return (
    <CardLayout height="100%">
      <Box sx={styles.container}>
        <Stack direction="row" sx={styles.headerStack}>
          <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
          <Typography variant="h3" color="whiteText">
            News
          </Typography>
        </Stack>
        <Box sx={styles.newsList}>
          {newsData.length === 0 ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 2,
              }}
            >
              <Typography variant="body2" color="textSecondary">
                No news available
              </Typography>
            </Box>
          ) : (
            newsData.map((news, index) => (
              <NewsCard key={`${news.title}-${index}`} news={news} />
            ))
          )}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default News;

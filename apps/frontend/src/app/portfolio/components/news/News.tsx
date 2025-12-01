import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import Icon from '@mdi/react';
import { mdiNewspaper } from '@mdi/js';
import { NewsCard } from './';
import { useNewsStyles } from './News.styles';
import { usePortfolioNews } from '../../../../api-hooks/portfolio/usePortfolioNews';
import { useMemo } from 'react';
import { LoadingFallbackComponents } from '../../../../components';
import { PortfolioStocksMarketNews } from '@ef-workspace/shared-utility';

const News = () => {
  const styles = useNewsStyles();
  const { data: portfolioNews, isLoading, error } = usePortfolioNews(1);

  // Sort by date (newest first) using API data directly
  const sortedNews = useMemo<PortfolioStocksMarketNews[]>(() => {
    if (!portfolioNews || !Array.isArray(portfolioNews)) {
      return [];
    }
    return [...portfolioNews].sort((a, b) => {
      const dateA = a.published_date || a.created_at || '';
      const dateB = b.published_date || b.created_at || '';
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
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
          {sortedNews.length === 0 ? (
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
            sortedNews.map((news, index) => (
              <NewsCard
                key={`${news.news_id || news.headline}-${index}`}
                news={news}
              />
            ))
          )}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default News;

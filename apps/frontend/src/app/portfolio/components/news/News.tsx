import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import Icon from '@mdi/react';
import { mdiNewspaper } from '@mdi/js';
import { NewsCard } from './';
import { useNewsStyles } from './News.styles';
import { usePortfolioNews } from '../../../../api-hooks/portfolio/usePortfolioNews';
import { useMemo, useRef, useEffect } from 'react';
import { LoadingFallbackComponents } from '../../../../components';
import { useVirtualizer } from '@tanstack/react-virtual';

import { useUserNews } from '../../../../api-hooks/portfolio/useUserPortfolioData';

interface NewsProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
}

const News = ({ viewMode = 'market', portfolioId = 0, activeCountry }: NewsProps) => {
  const styles = useNewsStyles();
  
  const portfolioNewsQuery = usePortfolioNews(portfolioId, 100, true);
  const userNewsQuery = useUserNews(activeCountry, 100, true);

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    ref,
  } = viewMode === 'portfolio' ? portfolioNewsQuery : userNewsQuery;

  // Flatten the pages
  const allNews = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) || [];
  }, [data]);

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? allNews.length + 1 : allNews.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 150, // Estimate card height
    overscan: 5,
  });

  useEffect(() => {
    const [lastItem] = [...rowVirtualizer.getVirtualItems()].reverse();
    if (!lastItem) return;

    if (
      lastItem.index >= allNews.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [
    hasNextPage,
    fetchNextPage,
    allNews.length,
    isFetchingNextPage,
    rowVirtualizer.getVirtualItems(),
  ]);

  if (isLoading) {
    return (
      <CardLayout ref={ref} height="100%">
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

  if (error || (!isLoading && allNews.length === 0)) {
    return (
      <CardLayout ref={ref} height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              News
            </Typography>
          </Stack>
          <Box sx={styles.errorContainer}>
            <Typography variant="body2" color="textSecondary">
              No news data present
            </Typography>
          </Box>
        </Box>
      </CardLayout>
    );
  }

  return (
    <CardLayout ref={ref} height="100%">
      <Box sx={styles.container}>
        <Stack direction="row" sx={styles.headerStack}>
          <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
          <Typography variant="h3" color="whiteText">
            News
          </Typography>
        </Stack>
        <Box
          ref={parentRef}
          sx={{
            ...styles.newsList,
            overflowY: 'auto',
            height: '100%',
            contain: 'strict',
          }}
        >
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const isLoaderRow = virtualRow.index > allNews.length - 1;
              const news = allNews[virtualRow.index];

              return (
                <div
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={rowVirtualizer.measureElement}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  {isLoaderRow ? (
                    hasNextPage ? (
                      <Box sx={{ p: 2, textAlign: 'center' }}>
                        <Typography color="textSecondary">
                          Loading more...
                        </Typography>
                      </Box>
                    ) : null
                  ) : (
                    <Box sx={{ pb: 2 }}>
                      <NewsCard news={news} />
                    </Box>
                  )}
                </div>
              );
            })}
          </div>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default News;

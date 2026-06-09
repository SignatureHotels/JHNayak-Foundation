import {
  Box,
  FormControl,
  MenuItem,
  Select,
  SelectChangeEvent,
  Stack,
  Typography,
} from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import Icon from '@mdi/react';
import { mdiNewspaper } from '@mdi/js';
import { NewsCard } from './';
import { useNewsStyles } from './News.styles';
import { usePortfolioNews } from '../../../../api-hooks/portfolio/usePortfolioNews';
import { useMemo, useRef, useEffect, useState } from 'react';
import { LoadingFallbackComponents } from '../../../../components';
import { useVirtualizer } from '@tanstack/react-virtual';

import { useUserNews } from '../../../../api-hooks/portfolio/useUserPortfolioData';
import { FilterOptions } from '../../utils/types';

/** News from `/portfolio/news` or `/portfolio/user-news`: causality rows are restricted server-side to `entity_type=stock` + `relation_type=primary_stock` (see `PortfolioService.causalityPrimaryStockNewsRowFilters`). */

const NEWS_SOURCE_TYPE_OPTIONS = [
  { label: 'Market news', value: 'market_news' },
  { label: 'Exchange announcements', value: 'exchange_announcement' },
  { label: 'Issuer IR', value: 'issuer_ir' },
  { label: 'Issuer newsroom', value: 'issuer_newsroom' },
  { label: 'Bing RSS', value: 'bing_rss' },
  { label: 'Google RSS', value: 'google_rss' },
] as const;

type NewsSourceTypeFilter = (typeof NEWS_SOURCE_TYPE_OPTIONS)[number]['value'];

interface NewsProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
  stockFilters?: FilterOptions;
}

const News = ({
  viewMode = 'market',
  portfolioId = 0,
  activeCountry,
  stockFilters,
}: NewsProps) => {
  const styles = useNewsStyles();
  const isPortfolioView = viewMode === 'portfolio';
  const [selectedSourceType, setSelectedSourceType] =
    useState<NewsSourceTypeFilter>('market_news');
  const sourceTypeFilters = useMemo(
    () => [selectedSourceType],
    [selectedSourceType]
  );

  const portfolioNewsQuery = usePortfolioNews(portfolioId, 10, false, {
    sectors: stockFilters?.sectors,
    sentiments: stockFilters?.sentiments,
    sourceTypes: sourceTypeFilters,
  });
  const userNewsQuery = useUserNews(
    activeCountry,
    10,
    false,
    {
      enabled: !isPortfolioView,
    },
    {
      sectors: stockFilters?.sectors,
      sentiments: stockFilters?.sentiments,
      sourceTypes: sourceTypeFilters,
    }
  );

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    ref,
  } = isPortfolioView ? portfolioNewsQuery : userNewsQuery;

  // Flatten the pages
  const allNews = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) || [];
  }, [data]);

  const parentRef = useRef<HTMLDivElement>(null);
  const autoFetchGuardRef = useRef<number>(-1);

  const handleSourceTypeChange = (event: SelectChangeEvent) => {
    setSelectedSourceType(event.target.value as NewsSourceTypeFilter);
  };

  const renderHeader = () => (
    <Stack direction="row" sx={styles.headerStack}>
      <Stack direction="row" sx={styles.headerTitleStack}>
        <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
        <Typography variant="h3" color="whiteText">
          News
        </Typography>
      </Stack>
      <FormControl size="small" sx={styles.sourceTypeControl}>
        <Select
          value={selectedSourceType}
          onChange={handleSourceTypeChange}
          sx={styles.sourceTypeSelect}
          MenuProps={{
            PaperProps: {
              sx: styles.sourceTypeMenu,
            },
          }}
        >
          {NEWS_SOURCE_TYPE_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Stack>
  );

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? allNews.length + 1 : allNews.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 150, // Estimate card height
    overscan: 5,
  });
  const virtualItems = rowVirtualizer.getVirtualItems();

  useEffect(() => {
    const scrollEl = parentRef.current;
    if (!scrollEl) return;
    const nearBottom =
      scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 120;
    if (!nearBottom) return;

    const [lastItem] = [...virtualItems].reverse();
    if (!lastItem) return;

    if (
      lastItem.index >= allNews.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      if (autoFetchGuardRef.current === allNews.length) return;
      autoFetchGuardRef.current = allNews.length;
      fetchNextPage();
    }
  }, [
    hasNextPage,
    fetchNextPage,
    allNews.length,
    isFetchingNextPage,
    virtualItems,
  ]);

  if (isLoading) {
    return (
      <CardLayout ref={ref} height="100%">
        <Box sx={styles.container}>
          {renderHeader()}
          <LoadingFallbackComponents />
        </Box>
      </CardLayout>
    );
  }

  if (error) {
    return (
      <CardLayout ref={ref} height="100%">
        <Box sx={styles.container}>
          {renderHeader()}
          <Box sx={styles.errorContainer}>
            <Typography variant="body2" color="textSecondary">
              Unable to load news
            </Typography>
          </Box>
        </Box>
      </CardLayout>
    );
  }

  if (!isLoading && allNews.length === 0) {
    return (
      <CardLayout ref={ref} height="100%">
        <Box sx={styles.container}>
          {renderHeader()}
          <Box sx={styles.errorContainer}>
            <Typography variant="body2" color="textSecondary">
              {isPortfolioView
                ? 'No news for the stocks in this portfolio (based on your assigned markets).'
                : 'No news data present'}
            </Typography>
          </Box>
        </Box>
      </CardLayout>
    );
  }

  return (
    <CardLayout ref={ref} height="100%">
      <Box sx={styles.container}>
        {renderHeader()}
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
                    hasNextPage && isFetchingNextPage ? (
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

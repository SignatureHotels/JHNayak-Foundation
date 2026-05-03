import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { UpcomingEarningCard } from './';
import { mdiNewspaper } from '@mdi/js';
import Icon from '@mdi/react';
import { useUpcomingEarningsStyles } from './UpcomingEarnings.styles';
import { usePortfolioUpcomingEarnings } from '../../../../api-hooks/portfolio/usePortfolioUpcomingEarnings';
import { useMemo, useRef, useEffect } from 'react';
import { LoadingFallbackComponents } from '../../../../components';
import { PortfolioStocksUpcomingEarnings } from '@ef-workspace/shared-utility';
import { useVirtualizer } from '@tanstack/react-virtual';

import { useUserUpcomingEarningsInfinite } from '../../../../api-hooks/portfolio/useUserPortfolioData';
import { FilterOptions } from '../../utils/types';

interface UpcomingEarningsProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
  stockFilters?: FilterOptions;
}

const UPCOMING_EARNINGS_PAGE_SIZE = 10;

const UpcomingEarnings = ({
  viewMode = 'market',
  portfolioId = 0,
  activeCountry,
  stockFilters,
}: UpcomingEarningsProps) => {
  const styles = useUpcomingEarningsStyles();
  const isPortfolioView = viewMode === 'portfolio';

  const portfolioEarningsQuery = usePortfolioUpcomingEarnings(
    portfolioId,
    isPortfolioView,
    {
      sectors: stockFilters?.sectors,
      sentiments: stockFilters?.sentiments,
    }
  );
  const userEarningsQuery = useUserUpcomingEarningsInfinite(
    activeCountry,
    UPCOMING_EARNINGS_PAGE_SIZE,
    !isPortfolioView,
    { enabled: !isPortfolioView },
    {
      sectors: stockFilters?.sectors,
      sentiments: stockFilters?.sentiments,
    }
  );

  const {
    data: portfolioUpcomingEarnings,
    isLoading,
    error,
    ref,
  } = portfolioEarningsQuery;
  const {
    data: marketUpcomingPages,
    isLoading: isMarketLoading,
    error: marketError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    ref: marketRef,
  } = userEarningsQuery;

  const loadingState = isPortfolioView ? isLoading : isMarketLoading;
  const errorState = isPortfolioView ? error : marketError;
  const cardRef = isPortfolioView ? ref : marketRef;

  const marketUpcomingEarnings = useMemo<PortfolioStocksUpcomingEarnings[]>(() => {
    return marketUpcomingPages?.pages.flatMap((page) => page) || [];
  }, [marketUpcomingPages]);

  const sourceEarnings = isPortfolioView
    ? portfolioUpcomingEarnings
    : marketUpcomingEarnings;

  // Filter out past dates, deduplicate, and sort by date using API data directly
  const sortedEarnings = useMemo<PortfolioStocksUpcomingEarnings[]>(() => {
    if (
      !sourceEarnings ||
      !Array.isArray(sourceEarnings)
    ) {
      return [];
    }

    // Get today's date at midnight (start of day) for comparison
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Filter out past dates using API data directly
    const futureEarnings = sourceEarnings.filter((item) => {
      if (!item.earnings_date) return false;
      const earningsDate = new Date(item.earnings_date);
      earningsDate.setHours(0, 0, 0, 0);
      return earningsDate.getTime() >= today.getTime();
    });

    // Deduplicate by ticker (keep only the first occurrence)
    const uniqueEarningsMap = new Map<
      string,
      PortfolioStocksUpcomingEarnings
    >();

    futureEarnings.forEach((item) => {
      const ticker = item.ticker || '';
      if (ticker && !uniqueEarningsMap.has(ticker)) {
        uniqueEarningsMap.set(ticker, item);
      }
    });

    // Convert to array and sort by date ascending (earliest first)
    const sorted = Array.from(uniqueEarningsMap.values()).sort((a, b) => {
      const dateA = a.earnings_date ? new Date(a.earnings_date).getTime() : 0;
      const dateB = b.earnings_date ? new Date(b.earnings_date).getTime() : 0;
      return dateA - dateB;
    });

    return sorted;
  }, [sourceEarnings]);

  const parentRef = useRef<HTMLDivElement>(null);
  const canFetchMore = !isPortfolioView && !!hasNextPage;
  const rowVirtualizer = useVirtualizer({
    count: canFetchMore ? sortedEarnings.length + 1 : sortedEarnings.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    overscan: 4,
  });
  const virtualItems = rowVirtualizer.getVirtualItems();

  useEffect(() => {
    if (isPortfolioView) return;
    const scrollEl = parentRef.current;
    if (!scrollEl) return;
    const nearBottom =
      scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 120;
    if (!nearBottom) return;

    const [lastItem] = [...virtualItems].reverse();
    if (!lastItem) return;
    if (
      lastItem.index >= sortedEarnings.length - 1 &&
      canFetchMore &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [
    isPortfolioView,
    virtualItems,
    sortedEarnings.length,
    canFetchMore,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  if (loadingState) {
    return (
      <CardLayout ref={cardRef} height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              Upcoming Earnings
            </Typography>
          </Stack>
          <LoadingFallbackComponents />
        </Box>
      </CardLayout>
    );
  }

  if (errorState) {
    return (
      <CardLayout ref={cardRef} height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              Upcoming Earnings
            </Typography>
          </Stack>
          <Box sx={styles.errorContainer}>
            <Typography variant="body2" color="textSecondary">
              Unable to load upcoming earnings
            </Typography>
          </Box>
        </Box>
      </CardLayout>
    );
  }

  if (!loadingState && sortedEarnings.length === 0) {
    return (
      <CardLayout ref={cardRef} height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              Upcoming Earnings
            </Typography>
          </Stack>
          <Box sx={styles.errorContainer}>
            <Typography variant="body2" color="textSecondary">
              {isPortfolioView
                ? 'No upcoming earnings for the stocks in this portfolio (based on your assigned markets).'
                : 'No upcoming earnings data present'}
            </Typography>
          </Box>
        </Box>
      </CardLayout>
    );
  }

  return (
    <CardLayout ref={cardRef} height="100%">
      <Box sx={styles.container}>
        <Stack direction="row" sx={styles.headerStack}>
          <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
          <Typography variant="h3" color="whiteText">
            Upcoming Earnings
          </Typography>
        </Stack>
        <Box
          ref={parentRef}
          sx={{ ...styles.earningsList, overflowY: 'auto', height: '100%' }}
        >
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const isLoaderRow = virtualRow.index > sortedEarnings.length - 1;
              const upcomingEarning = sortedEarnings[virtualRow.index];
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
                    canFetchMore && isFetchingNextPage ? (
                      <Box sx={{ p: 2, textAlign: 'center' }}>
                        <Typography color="textSecondary">Loading more...</Typography>
                      </Box>
                    ) : null
                  ) : (
                    <UpcomingEarningCard
                      key={`${upcomingEarning.ticker || 'earnings'}-${virtualRow.index}`}
                      upcomingEarning={upcomingEarning}
                    />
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

export default UpcomingEarnings;

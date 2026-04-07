import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { UpcomingEarningCard } from './';
import { mdiNewspaper } from '@mdi/js';
import Icon from '@mdi/react';
import { useUpcomingEarningsStyles } from './UpcomingEarnings.styles';
import { usePortfolioUpcomingEarnings } from '../../../../api-hooks/portfolio/usePortfolioUpcomingEarnings';
import { useMemo } from 'react';
import { LoadingFallbackComponents } from '../../../../components';
import { PortfolioStocksUpcomingEarnings } from '@ef-workspace/shared-utility';

import { useUserUpcomingEarnings } from '../../../../api-hooks/portfolio/useUserPortfolioData';

interface UpcomingEarningsProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
}

const UpcomingEarnings = ({ viewMode = 'market', portfolioId = 0, activeCountry }: UpcomingEarningsProps) => {
  const styles = useUpcomingEarningsStyles();
  
  const portfolioEarningsQuery = usePortfolioUpcomingEarnings(portfolioId, true);
  const userEarningsQuery = useUserUpcomingEarnings(activeCountry, true);

  const {
    data: portfolioUpcomingEarnings,
    isLoading,
    error,
    ref,
  } = viewMode === 'portfolio' ? portfolioEarningsQuery : userEarningsQuery;

  // Filter out past dates, deduplicate, and sort by date using API data directly
  const sortedEarnings = useMemo<PortfolioStocksUpcomingEarnings[]>(() => {
    if (
      !portfolioUpcomingEarnings ||
      !Array.isArray(portfolioUpcomingEarnings)
    ) {
      return [];
    }

    // Get today's date at midnight (start of day) for comparison
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Filter out past dates using API data directly
    const futureEarnings = portfolioUpcomingEarnings.filter((item) => {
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
    return Array.from(uniqueEarningsMap.values()).sort((a, b) => {
      const dateA = a.earnings_date ? new Date(a.earnings_date).getTime() : 0;
      const dateB = b.earnings_date ? new Date(b.earnings_date).getTime() : 0;
      return dateA - dateB;
    });
  }, [portfolioUpcomingEarnings]);

  if (isLoading) {
    return (
      <CardLayout ref={ref} height="100%">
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

  if (error || (!isLoading && sortedEarnings.length === 0)) {
    return (
      <CardLayout ref={ref} height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              Upcoming Earnings
            </Typography>
          </Stack>
          <Box sx={styles.errorContainer}>
            <Typography variant="body2" color="textSecondary">
              No upcoming earnings data present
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
            Upcoming Earnings
          </Typography>
        </Stack>
        <Box sx={styles.earningsList}>
          {sortedEarnings.length === 0 ? (
            <Box sx={styles.emptyContainer}>
              <Typography variant="body2" color="textSecondary">
                No upcoming earnings available
              </Typography>
            </Box>
          ) : (
            sortedEarnings.map((upcomingEarning, index) => (
              <UpcomingEarningCard
                key={`${upcomingEarning.ticker || 'earnings'}-${index}`}
                upcomingEarning={upcomingEarning}
              />
            ))
          )}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default UpcomingEarnings;

import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { UpcomingEarningCard } from './';
import { mdiNewspaper } from '@mdi/js';
import Icon from '@mdi/react';
import { useUpcomingEarningsStyles } from './UpcomingEarnings.styles';
import { UpcomingEarningData } from '../../utils/types';
import { usePortfolioUpcomingEarnings } from '../../../../api-hooks/portfolio/usePortfolioUpcomingEarnings';
import { useMemo } from 'react';
import { LoadingFallbackComponents } from '../../../../components';

const UpcomingEarnings = () => {
  const styles = useUpcomingEarningsStyles();
  const {
    data: portfolioUpcomingEarnings,
    isLoading,
    error,
  } = usePortfolioUpcomingEarnings(1);

  // Map API response to UpcomingEarningData format, filter out past dates, deduplicate, and sort by date (earliest first)
  const upcomingEarningsData = useMemo<UpcomingEarningData[]>(() => {
    if (
      !portfolioUpcomingEarnings ||
      !Array.isArray(portfolioUpcomingEarnings)
    ) {
      return [];
    }

    // Get today's date at midnight (start of day) for comparison
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Map and filter out past dates
    const mappedData = portfolioUpcomingEarnings
      .map((item) => {
        const earningsDate = new Date(item.earnings_date || '');
        earningsDate.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison

        return {
          ticker: item.ticker || '',
          company: item.company_name || '',
          estimatedEarnings: item.estimated_eps_usd || 0,
          date: earningsDate,
          value: item.market_cap_usd || 0,
        };
      })
      .filter((item) => {
        // Only include earnings that are today or in the future
        return item.date.getTime() >= today.getTime();
      });

    // Deduplicate by ticker (keep only the first occurrence)
    const uniqueEarningsMap = new Map<string, UpcomingEarningData>();

    mappedData.forEach((item) => {
      const ticker = item.ticker || '';
      // Only add if we haven't seen this ticker before
      if (ticker && !uniqueEarningsMap.has(ticker)) {
        uniqueEarningsMap.set(ticker, item);
      }
    });

    // Convert to array and sort by date ascending (earliest first)
    return Array.from(uniqueEarningsMap.values()).sort(
      (a, b) => a.date.getTime() - b.date.getTime()
    );
  }, [portfolioUpcomingEarnings]);

  if (isLoading) {
    return (
      <CardLayout height="100%">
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

  if (error) {
    return (
      <CardLayout height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              Upcoming Earnings
            </Typography>
          </Stack>
          <Box sx={styles.errorContainer}>
            <Typography variant="body2" color="error">
              Failed to load upcoming earnings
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
          Upcoming Earnings
        </Typography>
      </Stack>
      <Box sx={styles.earningsList}>
          {upcomingEarningsData.length === 0 ? (
            <Box sx={styles.emptyContainer}>
              <Typography variant="body2" color="textSecondary">
                No upcoming earnings available
              </Typography>
            </Box>
          ) : (
            upcomingEarningsData.map((upcomingEarning, index) => (
          <UpcomingEarningCard
                key={`${upcomingEarning.ticker}-${index}`}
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

import { useMemo, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import { useSearchParams } from 'react-router';
import { isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { CardLayout } from '../../../../components/card-layout';
import AlertsHeader from './AlertsHeader';
import AlertsCard from './AlertsCard';
import { useAlertsStyles } from './Alerts.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useChatroomStocksAlerts } from '../../../../api-hooks/chatroom-listening/useChatroomStocksAlerts';
import { getTimeRange } from '../../utils/dateFilters';

interface AlertsProps {
  timeFilter: string;
  customDateRange?: { start: Date | null; end: Date | null };
}

const Alerts = ({ timeFilter, customDateRange }: AlertsProps) => {
  const styles = useAlertsStyles();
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

  // Fetch alerts with infinite query
  const {
    data: alerts = [],
    total: _totalAlertsCount, // Prepend underscore to indicate unused
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isInitialLoading
  } = useChatroomStocksAlerts(stockId);

  // Filter and sort alerts by date in descending order (most recent first)
  const filteredAndSortedAlerts = useMemo(() => {
    let start: Date;
    let end: Date;

    if (timeFilter === 'custom' && customDateRange?.start && customDateRange?.end) {
      start = startOfDay(customDateRange.start);
      end = endOfDay(customDateRange.end);
    } else {
      const range = getTimeRange(timeFilter);
      start = new Date(range.startDate);
      end = new Date(range.endDate);
    }

    return [...alerts]
      .filter((alert) => {
        if (!alert.alert_date) return false;
        const alertDate = new Date(alert.alert_date);
        return isWithinInterval(alertDate, { start, end });
      })
      .sort((a, b) => {
        const dateA = a.alert_date ? new Date(a.alert_date).getTime() : 0;
        const dateB = b.alert_date ? new Date(b.alert_date).getTime() : 0;
        return dateB - dateA;
      });
  }, [alerts, timeFilter, customDateRange]);

  const totalFilteredAlerts = filteredAndSortedAlerts.length;

  const scrollFetchTriggeredRef = useRef(false);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const distanceFromBottom =
      target.scrollHeight - target.scrollTop - target.clientHeight;

    if (
      distanceFromBottom < 100 &&
      hasNextPage &&
      !isFetchingNextPage &&
      !scrollFetchTriggeredRef.current
    ) {
      scrollFetchTriggeredRef.current = true;
      fetchNextPage();
    } else if (distanceFromBottom >= 150) {
      scrollFetchTriggeredRef.current = false;
    }
  };

  return (
    <CardLayout variant="black" sx={styles.container}>
      <AlertsHeader totalAlerts={totalFilteredAlerts} />

      <Box sx={styles.alertsContainer} onScroll={handleScroll}>
        {isInitialLoading ? (
          <Box sx={styles.loadingContainer}>Loading alerts...</Box>
        ) : filteredAndSortedAlerts.length === 0 ? (
          <Box sx={styles.emptyContainer}>No alerts available</Box>
        ) : (
          <>
            {filteredAndSortedAlerts.map((alert) => (
              <AlertsCard key={alert.alert_id} alert={alert} />
            ))}
            {isFetchingNextPage && (
              <Box sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="textSecondary">
                  Loading more...
                </Typography>
              </Box>
            )}
          </>
        )}
      </Box>
    </CardLayout>
  );
};

export default Alerts;

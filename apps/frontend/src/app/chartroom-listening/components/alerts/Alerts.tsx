import { useRef, useMemo, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useSearchParams } from 'react-router';
import { CardLayout } from '../../../../components/card-layout';
import AlertsHeader from './AlertsHeader';
import AlertsCard from './AlertsCard';
import { useAlertsStyles } from './Alerts.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useChatroomStocksAlerts, AlertsViewType } from '../../../../api-hooks/chatroom-listening/useChatroomStocksAlerts';

interface AlertsProps {
  timeFilter: string;
  customDateRange?: { start: Date | null; end: Date | null };
  onInfluencerClick?: (name: string) => void;
  selectedAlertId?: number | null;
  onAlertSelect?: (id: number | null) => void;
}

const Alerts = ({
  timeFilter,
  customDateRange,
  onInfluencerClick,
  selectedAlertId,
  onAlertSelect
}: AlertsProps) => {
  const styles = useAlertsStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const [selectedView, setSelectedView] = useState<AlertsViewType>('news'); // Default to 'news' as requested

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

  // Fetch alerts with infinite query - Pass filters to hook
  const {
    data: alerts = [],
    total: _totalAlertsCount,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isInitialLoading
  } = useChatroomStocksAlerts(stockId, 100, true, timeFilter, customDateRange, selectedView);

  // Alerts are now already filtered by the backend
  const filteredAndSortedAlerts = alerts;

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
      <AlertsHeader
        totalAlerts={_totalAlertsCount}
        selectedView={selectedView}
        onViewChange={setSelectedView}
      />

      <Box sx={styles.alertsContainer} onScroll={handleScroll}>
        {isInitialLoading ? (
          <Box sx={styles.loadingContainer}>Loading alerts...</Box>
        ) : filteredAndSortedAlerts.length === 0 ? (
          <Box sx={styles.emptyContainer}>
            {selectedView === 'news' ? 'No news available' : 'No alerts available'}
          </Box>
        ) : (
          <>
            {filteredAndSortedAlerts.map((alert) => (
              <AlertsCard
                key={`${alert.alert_id}-${alert.alert_type}`}
                alert={alert}
                onInfluencerClick={onInfluencerClick}
                isSelected={alert.alert_id === selectedAlertId}
                onClick={() => onAlertSelect && onAlertSelect(alert.alert_id ?? null)}
              />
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

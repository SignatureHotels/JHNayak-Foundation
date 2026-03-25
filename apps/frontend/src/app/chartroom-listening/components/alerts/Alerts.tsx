import { useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import AlertsHeader from './AlertsHeader';
import AlertsCard from './AlertsCard';
import { useAlertsStyles } from './Alerts.styles';
import { useChatroomStocksAlerts, AlertsViewType } from '../../../../api-hooks/chatroom-listening/useChatroomStocksAlerts';

interface AlertsProps {
  stockId: number;
  timeFilter: string;
  customDateRange?: { start: Date | null; end: Date | null };
  onInfluencerClick?: (name: string) => void;
  selectedAlertId?: number | null;
  onAlertSelect?: (id: number | null) => void;
}

const Alerts = ({
  stockId,
  timeFilter,
  customDateRange,
  onInfluencerClick,
  selectedAlertId,
  onAlertSelect
}: AlertsProps) => {
  const styles = useAlertsStyles();
  const [selectedView, setSelectedView] = useState<AlertsViewType>('news'); // Default to 'news' as requested

  // stockId is now passed as a prop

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

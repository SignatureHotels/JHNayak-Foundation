import { useMemo, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import AlertsHeader from './AlertsHeader';
import AlertsCard from './AlertsCard';
import AlertsModal from './AlertsModal';
import { useAlertsStyles } from './Alerts.styles';
import { useChatroomStocksAlerts, AlertsViewType } from '../../../../api-hooks/chatroom-listening/useChatroomStocksAlerts';

/** News / Announcements load causality rows via insights API (`stock` + `primary_stock`); Alerts / All use chatroom `vw_stocks_market_alerts`. */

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
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  // Deduplicate by alert_id (causality-backed news/announcements use synthetic ids from the mapper)
  const deduplicatedAlerts = useMemo(() => {
    const seenIds = new Set<number>();
    return alerts.filter((alert) => {
      if (!alert.alert_id || seenIds.has(alert.alert_id)) return false;
      seenIds.add(alert.alert_id);
      return true;
    });
  }, [alerts]);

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
        onOpenModal={() => setIsModalOpen(true)}
      />

      <Box sx={styles.alertsContainer} onScroll={handleScroll}>
        {isInitialLoading ? (
          <Box sx={styles.loadingContainer}>Loading alerts...</Box>
        ) : deduplicatedAlerts.length === 0 ? (
          <Box sx={styles.emptyContainer}>
            {selectedView === 'news' 
              ? 'No news available' 
              : selectedView === 'announcements' 
                ? 'No announcements available' 
                : 'No alerts available'}
          </Box>
        ) : (
          <>
            {deduplicatedAlerts.map((alert) => (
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
      <AlertsModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        stockId={stockId}
        timeFilter={timeFilter}
        selectedView={selectedView}
        customDateRange={customDateRange}
        onInfluencerClick={onInfluencerClick}
      />
    </CardLayout>
  );
};

export default Alerts;

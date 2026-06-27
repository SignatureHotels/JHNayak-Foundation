import { useMemo, useRef, useState } from 'react';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiFullscreen } from '@mdi/js';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import AlertsCard from './AlertsCard';
import AlertsModal from './AlertsModal';
import { useAlertsStyles } from './Alerts.styles';
import { useChatroomStocksAlerts } from '../../../../api-hooks/chatroom-listening/useChatroomStocksAlerts';

/** News / Events load via unified `/news/stock`. */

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
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    data: alerts = [],
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isInitialLoading
  } = useChatroomStocksAlerts(stockId, 100, true, timeFilter, customDateRange, 'all');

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
    <Box>
      <CardLayout variant="black" sx={styles.container}>
        <Box sx={styles.contentWrapper}>
          <SectionHeader
            title="News & Events"
            innerHeader
            rightComponent={
              <Tooltip title="Open full screen">
                <IconButton
                  size="small"
                  sx={styles.headerIconButton}
                  onClick={() => setIsModalOpen(true)}
                >
                  <Icon path={mdiFullscreen} size={0.8} />
                </IconButton>
              </Tooltip>
            }
          />
          <Box sx={styles.divider} />
          <Box sx={styles.alertsContainer} onScroll={handleScroll}>
            {isInitialLoading ? (
              <Box sx={styles.loadingContainer}>Loading...</Box>
            ) : deduplicatedAlerts.length === 0 ? (
              <Box sx={styles.emptyContainer}>
                No news or events available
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
        </Box>
      </CardLayout>
      <AlertsModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        stockId={stockId}
        timeFilter={timeFilter}
        customDateRange={customDateRange}
        onInfluencerClick={onInfluencerClick}
      />
    </Box>
  );
};

export default Alerts;

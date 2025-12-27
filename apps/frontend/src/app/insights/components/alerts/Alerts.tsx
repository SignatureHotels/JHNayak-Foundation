import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { AlertCard } from './';
import { useAlertsStyles } from './Alerts.styles';
import { useStockAlerts } from '../../../../api-hooks/insights/useStockAlerts';
import { useMemo, useRef, useEffect } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

interface AlertsProps {
  stockId: number;
}

const Alerts = ({ stockId }: AlertsProps) => {
  const styles = useAlertsStyles();
  const {
    data: alerts = [],
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useStockAlerts(stockId);

  // Sort by date (newest first)
  const sortedAlerts = useMemo(() => {
    return [...alerts].sort((a, b) => {
      const dateA = a.alert_date || a.created_at || '';
      const dateB = b.alert_date || b.created_at || '';
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
  }, [alerts]);

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? sortedAlerts.length + 1 : sortedAlerts.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100,
    overscan: 5,
  });

  useEffect(() => {
    const [lastItem] = [...rowVirtualizer.getVirtualItems()].reverse();
    if (!lastItem) return;

    if (
      lastItem.index >= sortedAlerts.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [
    hasNextPage,
    fetchNextPage,
    sortedAlerts.length,
    isFetchingNextPage,
    rowVirtualizer.getVirtualItems(),
  ]);

  console.log('alerts', alerts);

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.contentWrapper}>
        <SectionHeader title={COMPONENT_LABELS.ALERTS} innerHeader />
        <Box sx={styles.divider} />
        <Box
          ref={parentRef}
          sx={{
            ...styles.alertsList,
            overflowY: 'auto',
            height: '100%',
          }}
        >
          {isLoading && (
            <Box
              sx={{ padding: 2, textAlign: 'center', color: 'text.secondary' }}
            >
              Loading...
            </Box>
          )}
          {!isLoading && sortedAlerts.length === 0 && (
            <Box sx={{ padding: 2 }}>
              <Box sx={{ color: 'text.secondary', textAlign: 'center' }}>
                No alerts available
              </Box>
            </Box>
          )}
          {!isLoading && sortedAlerts.length > 0 && (
            <div
              style={{
                height: `${rowVirtualizer.getTotalSize()}px`,
                width: '100%',
                position: 'relative',
              }}
            >
              {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const isLoaderRow = virtualRow.index > sortedAlerts.length - 1;
                const alert = sortedAlerts[virtualRow.index];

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
                      <Box>
                        <AlertCard alert={alert} />
                        {virtualRow.index < sortedAlerts.length - 1 && (
                          <Box sx={styles.divider} />
                        )}
                      </Box>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default Alerts;

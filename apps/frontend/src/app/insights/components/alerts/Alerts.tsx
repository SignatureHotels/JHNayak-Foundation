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
    return [...alerts]
      .filter((a) => a.alert_type !== 'NEWS')
      .sort((a, b) => {
        // Helper to get numeric severity
        const getSeverityScore = (severity?: string | null) => {
          if (!severity) return 0;
          const s = severity.toLowerCase();
          if (s.includes('high') || s.includes('critical')) return 3;
          if (s.includes('medium') || s.includes('moderate')) return 2;
          return 1; // Low
        };

        const scoreA = getSeverityScore(a.severity);
        const scoreB = getSeverityScore(b.severity);

        // 1. Sort by Severity (High -> Low)
        if (scoreA !== scoreB) {
          return scoreB - scoreA;
        }

        // 2. Sort by Date (Newest -> Oldest)
        // User requested to prioritize alert_date
        const dateA = a.alert_date ? new Date(a.alert_date).getTime() : 0;
        const dateB = b.alert_date ? new Date(b.alert_date).getTime() : 0;

        return dateB - dateA;
      });
  }, [alerts]);

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? sortedAlerts.length + 1 : sortedAlerts.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100,
    overscan: 5,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const lastVisibleIndex =
    virtualItems.length > 0 ? virtualItems[virtualItems.length - 1].index : -1;

  // Track the last index we triggered a fetch for, to avoid
  // firing fetchNextPage repeatedly for the same visible bottom row.
  const lastFetchIndexRef = useRef<number | null>(null);

  useEffect(() => {
    const container = parentRef.current;
    if (!container) return;

    if (lastVisibleIndex < 0) return;

    // Only trigger fetch if user has actually scrolled down
    // This avoids auto-loading all pages when the filtered list is short/empty
    const hasUserScrolled = container.scrollTop > 0;

    // Avoid repeated fetches while the same bottom row is visible
    if (lastFetchIndexRef.current === lastVisibleIndex) {
      return;
    }

    if (
      hasUserScrolled &&
      lastVisibleIndex >= sortedAlerts.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      lastFetchIndexRef.current = lastVisibleIndex;
      fetchNextPage();
    }
  }, [
    hasNextPage,
    fetchNextPage,
    sortedAlerts.length,
    isFetchingNextPage,
    lastVisibleIndex,
  ]);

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

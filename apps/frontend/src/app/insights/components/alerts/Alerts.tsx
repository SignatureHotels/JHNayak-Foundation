import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { AlertCard } from './';
import { useAlertsStyles } from './Alerts.styles';
import { useStockAlerts } from '../../../../api-hooks/insights/useStockAlerts';
import { useMemo, useRef, useEffect } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Timeframe } from '../../utils/historical-price-transform';
import { subDays, startOfDay, isAfter } from 'date-fns';

interface AlertsProps {
  stockId: number;
  globalTimeframe: Timeframe;
}

const Alerts = ({ stockId, globalTimeframe }: AlertsProps) => {
  const styles = useAlertsStyles();
  const {
    data: alerts = [],
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useStockAlerts(stockId);

  // Calculate cutoff date based on global timeframe
  const cutoff = useMemo(() => {
    const today = startOfDay(new Date());
    if (globalTimeframe === 'today') return today;
    if (globalTimeframe === '1w') return subDays(today, 7);
    if (globalTimeframe === '1m') return subDays(today, 30);
    if (globalTimeframe === '2m') return subDays(today, 60);
    if (globalTimeframe === '6m') return subDays(today, 180);
    if (globalTimeframe === '1y') return subDays(today, 365);
    if (globalTimeframe === '5y') return subDays(today, 1825);
    if (globalTimeframe === '10y') return subDays(today, 3650);
    return null;
  }, [globalTimeframe]);

  // Sort by date (newest first)
  const sortedAlerts = useMemo(() => {
    const seenIds = new Set<number>();

    return [...alerts]
      .filter((a) => a.alert_type !== 'NEWS')
      .filter((a) => {
        if (!a.alert_id || seenIds.has(a.alert_id)) return false;
        seenIds.add(a.alert_id);

        if (!cutoff) return true;
        if (!a.alert_date) return false;
        return isAfter(new Date(a.alert_date), cutoff);
      })
      .sort((a, b) => {
        // Helper to get numeric severity
        const getSeverityScore = (severity?: string | null) => {
          if (!severity) return 0;
          const s = severity.toLowerCase();
          if (s.includes('high') || s.includes('critical')) return 3;
          if (s.includes('medium') || s.includes('moderate')) return 2;
          return 1; // Low
        };

        // 1. Sort by Date (Newest -> Oldest)
        const dateA = a.alert_date ? new Date(a.alert_date).getTime() : 0;
        const dateB = b.alert_date ? new Date(b.alert_date).getTime() : 0;

        if (dateA !== dateB) {
          return dateB - dateA;
        }

        // 2. Sort by Severity (High -> Low)
        const scoreA = getSeverityScore(a.severity);
        const scoreB = getSeverityScore(b.severity);

        return scoreB - scoreA;
      });
  }, [alerts, cutoff]);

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
    alerts,
    globalTimeframe,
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
          {/* Show loader only if we actually want to fetch more */}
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

                // Hide loader if we passed cutoff
                // strict check: if we have alerts, and the last one is older than cutoff, we stop showing loader
                const isLastPageOlder = cutoff && alerts.length > 0 &&
                  alerts[alerts.length - 1].alert_date &&
                  isAfter(cutoff, new Date(alerts[alerts.length - 1].alert_date!));

                const showLoader = hasNextPage && !isLastPageOlder;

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
                      showLoader ? (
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

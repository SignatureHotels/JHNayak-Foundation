import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { EventCard } from './';
import { useEventsStyles } from './Events.styles';
import { useStockAlerts } from '../../../../api-hooks/insights/useStockAlerts';
import { useStocksEvents } from '../../../../api-hooks/insights/useStocksEvents';
import { EventData } from '../../utils/types';
import { useMemo, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

import { Timeframe } from '../../utils/historical-price-transform';
import { subDays, startOfDay, isAfter } from 'date-fns';

interface EventsProps {
  stockId: number;
  globalTimeframe: Timeframe;
}

const Events = ({ stockId, globalTimeframe }: EventsProps) => {
  const styles = useEventsStyles();
  const { startDate, endDate } = useMemo(() => {
    const today = startOfDay(new Date());
    if (globalTimeframe === 'today') {
      return { startDate: today.toISOString(), endDate: new Date().toISOString() };
    }
    const days =
      globalTimeframe === '1w'
        ? 7
        : globalTimeframe === '1m'
          ? 30
          : globalTimeframe === '2m'
            ? 60
            : globalTimeframe === '6m'
              ? 180
              : globalTimeframe === '1y'
                ? 365
                : globalTimeframe === '5y'
                  ? 1825
                  : globalTimeframe === '10y'
                    ? 3650
                    : null;
    if (!days) return { startDate: undefined, endDate: undefined };
    return {
      startDate: subDays(today, days).toISOString(),
      endDate: new Date().toISOString(),
    };
  }, [globalTimeframe]);

  const {
    data: newsAlerts = [],
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useStockAlerts(stockId, 100, true, {
    alertType: 'NEWS',
    startDate,
    endDate,
  });

  const {
    data: stockEvents = [],
    isLoading: isEventsLoading,
  } = useStocksEvents(stockId, true);

  // Calculate cutoff date first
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

  const filteredNews: EventData[] = useMemo(() => {
    const seenNewsIds = new Set<number>();
    const mappedNews = newsAlerts
      .filter((item) => {
        if (!item.alert_id || seenNewsIds.has(item.alert_id)) return false;
        seenNewsIds.add(item.alert_id);
        return true;
      })
      .map((item) => {
        const dt = item.alert_date ? new Date(item.alert_date) : null;
        const dateString =
          dt && !isNaN(dt.getTime())
            ? dt.toISOString()
            : item.alert_date || '';
        const timeString =
          dt && !isNaN(dt.getTime())
            ? dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';
        return {
          id: `news-${String(item.alert_id ?? Math.random())}`,
          source: item.source || 'News',
          headline: item.description || '',
          date: dateString,
          time: timeString,
          url: item.url,
        };
      });

    const seenEventIds = new Set<number>();
    const mappedEvents = stockEvents
      .filter((event) => {
        if (!event.event_id || seenEventIds.has(event.event_id)) return false;
        seenEventIds.add(event.event_id);
        return true;
      })
      .map((event) => {
        const dt = event.event_time ? new Date(event.event_time) : null;
        const dateString =
          dt && !isNaN(dt.getTime()) ? dt.toISOString() : event.event_time || '';
        const timeString =
          dt && !isNaN(dt.getTime())
            ? dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';
        return {
          id: `event-${String(event.event_id)}`,
          source: event.event_source || 'Event',
          headline: event.event_description || '',
          date: dateString,
          time: timeString,
        };
      });

    return [...mappedNews, ...mappedEvents]
      .filter((item) => {
        if (!cutoff) return true;
        if (!item.date) return false;
        return isAfter(new Date(item.date), cutoff);
      })
      .sort((a, b) => {
        const dateA = a.date ? new Date(a.date).getTime() : 0;
        const dateB = b.date ? new Date(b.date).getTime() : 0;
        return dateB - dateA;
      });
  }, [newsAlerts, stockEvents, cutoff]);

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? filteredNews.length + 1 : filteredNews.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100,
    overscan: 5,
  });

  // Simple scroll-based infinite load: one fetch per bottom approach
  const scrollFetchTriggeredRef = useRef(false);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const distanceFromBottom =
      target.scrollHeight - target.scrollTop - target.clientHeight;

    let shouldFetchMore =
      hasNextPage && !isFetchingNextPage && !scrollFetchTriggeredRef.current;

    // Strict cutoff check
    if (newsAlerts.length > 0 && cutoff) {
      const lastRawDate = newsAlerts[newsAlerts.length - 1].alert_date
        ? new Date(newsAlerts[newsAlerts.length - 1].alert_date!)
        : null;
      // If cutoff is AFTER lastRawDate (meaning lastRawDate is older than cutoff)
      if (lastRawDate && isAfter(cutoff, lastRawDate)) {
        shouldFetchMore = false;
      }
    }

    if (
      distanceFromBottom < 100 &&
      shouldFetchMore
    ) {
      scrollFetchTriggeredRef.current = true;
      fetchNextPage();
    } else if (distanceFromBottom >= 150) {
      // User moved away from the bottom enough; allow next trigger
      scrollFetchTriggeredRef.current = false;
    }
  };

  return (
    <Box>
      <CardLayout variant="black" sx={styles.container}>
        <Box sx={styles.contentWrapper}>
          <SectionHeader
            title={`${COMPONENT_LABELS.EVENTS} & News`}
            innerHeader
          />
          <Box sx={styles.divider} />
          <Box
            ref={parentRef}
            sx={{
              ...styles.eventsList,
              overflowY: 'auto',
              height: '100%',
            }}
            onScroll={handleScroll}
          >
            {(isLoading || isEventsLoading) && (
              <Box sx={styles.statusText}>Loading...</Box>
            )}
            {!isLoading && filteredNews.length === 0 && (
              <Box sx={styles.statusText}>No events or news available</Box>
            )}
            {!isLoading && filteredNews.length > 0 && (
              <div
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                  width: '100%',
                  position: 'relative',
                }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const isLoaderRow =
                    virtualRow.index > filteredNews.length - 1;
                  const event = filteredNews[virtualRow.index];
                  // Hide loader if we passed cutoff
                  let showLoader = hasNextPage && isFetchingNextPage;
                  if (newsAlerts.length > 0 && cutoff) {
                    const lastRawDate = newsAlerts[newsAlerts.length - 1].alert_date
                      ? new Date(newsAlerts[newsAlerts.length - 1].alert_date!)
                      : null;
                    if (lastRawDate && isAfter(cutoff, lastRawDate)) {
                      showLoader = false;
                    }
                  }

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
                        <EventCard event={event} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Box>
        </Box>
      </CardLayout>
    </Box>
  );
};

export default Events;

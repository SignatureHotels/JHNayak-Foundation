import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiFullscreen } from '@mdi/js';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { EventCard, EventsModal } from './';
import { useEventsStyles } from './Events.styles';
import { useStockCausalityNewsFeed } from '../../../../api-hooks/insights/useStockCausalityNewsFeed';
import { EventData } from '../../utils/types';
import { useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

import { Timeframe } from '../../utils/historical-price-transform';
import { subDays, startOfDay, isAfter } from 'date-fns';
import { parseCalendarDateFromTimestampText } from '../../../../utils';

/** Prefer published time; if absent or blank, use fetched time. */
function newsTimestampForDisplay(published: unknown, fetched: unknown): string {
  const pub = typeof published === 'string' ? published.trim() : '';
  const fet = typeof fetched === 'string' ? fetched.trim() : '';
  return pub || fet || '';
}

function sortTimeFromRawTimestamp(raw: string): number {
  if (!raw) return 0;
  const cal = parseCalendarDateFromTimestampText(raw);
  if (cal) return cal.getTime();
  const t = new Date(raw).getTime();
  return Number.isNaN(t) ? 0 : t;
}

interface EventsProps {
  stockId: number;
  globalTimeframe: Timeframe;
}

const Events = ({ stockId, globalTimeframe }: EventsProps) => {
  const styles = useEventsStyles();
  const [isModalOpen, setIsModalOpen] = useState(false);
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
    data: causalityNews = [],
    isLoading: isNewsLoading,
    fetchNextPage: fetchNextNewsPage,
    hasNextPage: hasNextNewsPage,
    isFetchingNextPage: isFetchingNextNewsPage,
  } = useStockCausalityNewsFeed(stockId, 100, true, {
    tab: 'direct',
    startDate,
    endDate,
  });

  const {
    data: causalityEvents = [],
    isLoading: isEventsLoading,
    fetchNextPage: fetchNextEventsPage,
    hasNextPage: hasNextEventsPage,
    isFetchingNextPage: isFetchingNextEventsPage,
  } = useStockCausalityNewsFeed(stockId, 100, true, {
    tab: 'events',
    startDate,
    endDate,
  });

  const isLoading = isNewsLoading || isEventsLoading;
  const isFetchingNextPage = isFetchingNextNewsPage || isFetchingNextEventsPage;
  const hasNextPage = hasNextNewsPage || hasNextEventsPage;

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
    const seenNewsKeys = new Set<string>();
    const mappedNews = causalityNews
      .filter((item) => {
        const url =
          typeof item.canonical_url === 'string' ? item.canonical_url.trim() : '';
        const key = url || `news_item_id:${String(item.news_item_id)}`;
        if (!key || seenNewsKeys.has(key)) return false;
        seenNewsKeys.add(key);
        return true;
      })
      .map((item) => {
        const url =
          typeof item.canonical_url === 'string' ? item.canonical_url.trim() : '';
        const at = newsTimestampForDisplay(item.published_at, item.fetched_at);
        const cal = parseCalendarDateFromTimestampText(at);
        const dt =
          cal ??
          (at
            ? (() => {
                const parsed = new Date(at);
                return Number.isNaN(parsed.getTime()) ? null : parsed;
              })()
            : null);
        const dateString = at;
        const timeString =
          dt && !Number.isNaN(dt.getTime())
            ? dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';
        return {
          id: `news-${url || String(item.news_item_id)}`,
          source:
            (typeof item.source_name === 'string' && item.source_name.trim()) ||
            (typeof item.source_domain === 'string' && item.source_domain.trim()) ||
            'News',
          headline: (typeof item.headline === 'string' && item.headline) || '',
          description:
            (typeof item.summary_short === 'string' && item.summary_short.trim()) ||
            undefined,
          date: dateString,
          time: timeString,
          url: item.canonical_url,
        };
      });

    const seenEventKeys = new Set<string>();
    const mappedEvents = causalityEvents
      .filter((item) => {
        const url =
          typeof item.canonical_url === 'string' ? item.canonical_url.trim() : '';
        const key = url || `news_item_id:${String(item.news_item_id)}`;
        if (!key || seenEventKeys.has(key)) return false;
        seenEventKeys.add(key);
        return true;
      })
      .map((item) => {
        const url =
          typeof item.canonical_url === 'string' ? item.canonical_url.trim() : '';
        const at = newsTimestampForDisplay(item.published_at, item.fetched_at);
        const cal = parseCalendarDateFromTimestampText(at);
        const dt =
          cal ??
          (at
            ? (() => {
                const parsed = new Date(at);
                return Number.isNaN(parsed.getTime()) ? null : parsed;
              })()
            : null);
        const dateString = at;
        const timeString =
          dt && !Number.isNaN(dt.getTime())
            ? dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';
        return {
          id: `event-${url || String(item.news_item_id)}`,
          source:
            (typeof item.source_name === 'string' && item.source_name.trim()) ||
            (typeof item.source_domain === 'string' && item.source_domain.trim()) ||
            'Event',
          headline: (typeof item.headline === 'string' && item.headline) || '',
          description:
            (typeof item.summary_short === 'string' && item.summary_short.trim()) ||
            undefined,
          date: dateString,
          time: timeString,
          url: item.canonical_url,
        };
      });

    return [...mappedNews, ...mappedEvents]
      .filter((item) => {
        if (!cutoff) return true;
        if (!item.date) return false;
        return isAfter(new Date(sortTimeFromRawTimestamp(item.date)), cutoff);
      })
      .sort((a, b) => {
        return sortTimeFromRawTimestamp(b.date) - sortTimeFromRawTimestamp(a.date);
      });
  }, [causalityNews, causalityEvents, cutoff]);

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

    let newsPassedCutoff = false;
    if (causalityNews.length > 0 && cutoff) {
      const lastRow = causalityNews[causalityNews.length - 1];
      const lastAt = newsTimestampForDisplay(
        lastRow.published_at,
        lastRow.fetched_at
      );
      const lastMs = sortTimeFromRawTimestamp(lastAt);
      const lastRawDate = lastMs ? new Date(lastMs) : null;
      if (lastRawDate && isAfter(cutoff, lastRawDate)) {
        newsPassedCutoff = true;
      }
    }

    let eventsPassedCutoff = false;
    if (causalityEvents.length > 0 && cutoff) {
      const lastRow = causalityEvents[causalityEvents.length - 1];
      const lastAt = newsTimestampForDisplay(
        lastRow.published_at,
        lastRow.fetched_at
      );
      const lastMs = sortTimeFromRawTimestamp(lastAt);
      const lastRawDate = lastMs ? new Date(lastMs) : null;
      if (lastRawDate && isAfter(cutoff, lastRawDate)) {
        eventsPassedCutoff = true;
      }
    }

    const shouldFetchNews = hasNextNewsPage && !isFetchingNextNewsPage && !newsPassedCutoff;
    const shouldFetchEvents = hasNextEventsPage && !isFetchingNextEventsPage && !eventsPassedCutoff;
    const shouldFetchMore = shouldFetchNews || shouldFetchEvents;

    if (
      distanceFromBottom < 100 &&
      shouldFetchMore &&
      !scrollFetchTriggeredRef.current
    ) {
      scrollFetchTriggeredRef.current = true;
      if (shouldFetchNews) fetchNextNewsPage();
      if (shouldFetchEvents) fetchNextEventsPage();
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
          <Box
            ref={parentRef}
            sx={{
              ...styles.eventsList,
              overflowY: 'auto',
              height: '100%',
            }}
            onScroll={handleScroll}
          >
            {isLoading && (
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
                  
                  let showLoader = isFetchingNextPage;
                  if (cutoff) {
                    let newsPassed = false;
                    let eventsPassed = false;
                    if (causalityNews.length > 0) {
                      const last = causalityNews[causalityNews.length - 1];
                      const lastAt = newsTimestampForDisplay(last.published_at, last.fetched_at);
                      const lastMs = sortTimeFromRawTimestamp(lastAt);
                      const lastRawDate = lastMs ? new Date(lastMs) : null;
                      if (lastRawDate && isAfter(cutoff, lastRawDate)) {
                        newsPassed = true;
                      }
                    }
                    if (causalityEvents.length > 0) {
                      const last = causalityEvents[causalityEvents.length - 1];
                      const lastAt = newsTimestampForDisplay(last.published_at, last.fetched_at);
                      const lastMs = sortTimeFromRawTimestamp(lastAt);
                      const lastRawDate = lastMs ? new Date(lastMs) : null;
                      if (lastRawDate && isAfter(cutoff, lastRawDate)) {
                        eventsPassed = true;
                      }
                    }
                    if (newsPassed && eventsPassed) {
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
      <EventsModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        stockId={stockId}
        initialStartDate={startDate}
        initialEndDate={endDate}
      />
    </Box>
  );
};

export default Events;

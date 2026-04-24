import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { EventCard } from './';
import { useEventsStyles } from './Events.styles';
import { useStockNews } from '../../../../api-hooks/insights/useStockNews';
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

  const {
    data: news = [],
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useStockNews(stockId);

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
    const seenIds = new Set<number>();

    return news
      .filter((item) => {
        if (!item.news_id || seenIds.has(item.news_id)) return false;
        seenIds.add(item.news_id);
        return true;
      })
      .map((item) => {
        const dt = item.published_date ? new Date(item.published_date) : null;
        const dateString =
          dt && !isNaN(dt.getTime())
            ? dt.toISOString()
            : item.published_date || '';
        const timeString =
          dt && !isNaN(dt.getTime())
            ? dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';
        return {
          id: String(item.news_id ?? Math.random()),
          source: item.source || 'News',
          headline: item.headline || '',
          date: dateString,
          time: timeString,
          url: item.url,
        };
      })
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
  }, [news, cutoff]);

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

    let shouldFetchMore = hasNextPage && !isFetchingNextPage && !scrollFetchTriggeredRef.current;

    // Strict cutoff check
    if (news.length > 0 && cutoff) {
      const lastRawDate = news[news.length - 1].published_date ? new Date(news[news.length - 1].published_date!) : null;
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
            {isLoading && <Box sx={styles.statusText}>Loading...</Box>}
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
                  if (news.length > 0 && cutoff) {
                    const lastRawDate = news[news.length - 1].published_date ? new Date(news[news.length - 1].published_date!) : null;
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

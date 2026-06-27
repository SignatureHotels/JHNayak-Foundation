import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiFullscreen } from '@mdi/js';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { EventCard, EventsModal } from './';
import { useEventsStyles } from './Events.styles';
import { useNewsFeed } from '../../../../api-hooks/news/useNewsFeed';
import { EventData } from '../../utils/types';
import { useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Timeframe } from '../../utils/historical-price-transform';
import { subDays, startOfDay, isAfter } from 'date-fns';
import {
  mapNewsFeedItemToEventData,
  sortTimeFromNewsFeedItem,
} from '../../../../utils/news-feed';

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
    data: feedItems = [],
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useNewsFeed(100, true, {
    scope: 'stock',
    stockId,
    kind: 'all',
    startDate,
    endDate,
  });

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
    const seen = new Set<string>();
    return feedItems
      .filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      })
      .filter((item) => {
        if (!cutoff) return true;
        const time = sortTimeFromNewsFeedItem(item);
        if (!time) return false;
        return isAfter(new Date(time), cutoff);
      })
      .sort((a, b) => sortTimeFromNewsFeedItem(b) - sortTimeFromNewsFeedItem(a))
      .map(mapNewsFeedItemToEventData);
  }, [feedItems, cutoff]);

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? filteredNews.length + 1 : filteredNews.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100,
    overscan: 5,
  });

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
                        isFetchingNextPage ? (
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

import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { EventCard } from './';
import { useEventsStyles } from './Events.styles';
import { usePortfolioNews } from '../../../../api-hooks/portfolio/usePortfolioNews';
import { EventData } from '../../utils/types';
import { useMemo, useRef, useEffect } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

interface EventsProps {
  stockId: number;
}

const Events = ({ stockId }: EventsProps) => {
  const styles = useEventsStyles();
  // Using portfolio news (portfolioId = 1) and filtering by stockId
  // Note: This only shows news for stocks in portfolio 1. For all events for a stock,
  // consider using useStocksEvents(stockId) instead.

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    usePortfolioNews(1);

  // Flatten
  const allNews = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) || [];
  }, [data]);

  const filteredNews: EventData[] = useMemo(() => {
    return allNews
      .filter((item) => {
        // Filter by stockId - only show items matching this stock
        if (!stockId) return false;
        return item.stock_id === stockId;
      })
      .sort((a, b) => {
        // Sort by published_date descending (newest first)
        const dateA = a.published_date
          ? new Date(a.published_date).getTime()
          : 0;
        const dateB = b.published_date
          ? new Date(b.published_date).getTime()
          : 0;
        return dateB - dateA;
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
          id: String(item.news_id ?? item.headline ?? Math.random()),
          source: item.source || 'News',
          headline: item.headline || item.description || '',
          date: dateString,
          time: timeString,
        };
      });
  }, [allNews, stockId]);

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

    if (
      distanceFromBottom < 100 &&
      hasNextPage &&
      !isFetchingNextPage &&
      !scrollFetchTriggeredRef.current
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
                  const showLoader = hasNextPage && isFetchingNextPage;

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

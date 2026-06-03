import { useMemo, useState } from 'react';
import {
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  alpha,
} from '@mui/material';
import {
  PortfolioStocksDetails,
  StockCausalityNewsFeed,
  StocksEvents,
} from '@ef-workspace/shared-utility';
import { useStockCausalityNewsFeed } from '../../../../api-hooks/insights/useStockCausalityNewsFeed';
import { useStocksEvents } from '../../../../api-hooks/insights/useStocksEvents';
import { formatShortDate, parseCalendarDateFromTimestampText } from '../../../../utils';
import { themeColors } from '../../../../theme/palette';
import { NewsFilters, NewsTab } from '../../utils/types';
import { COMPONENT_LABELS } from '../../utils/constants';
import { useNewsSectionStyles } from './NewsSection.styles';

interface NewsSectionProps {
  filters: NewsFilters;
  selectedStock: PortfolioStocksDetails | null;
}

interface NewsSectionItem {
  id: string;
  source: string;
  headline: string;
  description?: string;
  date: string;
  time?: string;
  url?: string | null;
}

const toStartIso = (value: string) => {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

const toEndIso = (value: string) => {
  if (!value) return undefined;
  const date = new Date(`${value}T23:59:59.999`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

const getDisplayTimestamp = (published: unknown, fetched: unknown) => {
  const pub = typeof published === 'string' ? published.trim() : '';
  const fet = typeof fetched === 'string' ? fetched.trim() : '';
  return pub || fet || '';
};

const sortTimeFromRawTimestamp = (raw: string) => {
  if (!raw) return 0;
  const cal = parseCalendarDateFromTimestampText(raw);
  if (cal) return cal.getTime();
  const t = new Date(raw).getTime();
  return Number.isNaN(t) ? 0 : t;
};

const isWithinDateRange = (
  rawDate: string,
  startDate?: string,
  endDate?: string
) => {
  const time = sortTimeFromRawTimestamp(rawDate);
  if (!time) return false;
  if (startDate && time < new Date(startDate).getTime()) return false;
  if (endDate && time > new Date(endDate).getTime()) return false;
  return true;
};

const getTimeText = (rawDate: string) => {
  const parsed = rawDate ? new Date(rawDate) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const matchesNewsSearch = (item: NewsSectionItem, search: string) => {
  const query = search.trim().toLowerCase();
  if (!query) return true;
  return [item.source, item.headline, item.description, item.date, item.url]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(query));
};

const mapNewsRow = (item: StockCausalityNewsFeed): NewsSectionItem => {
  const timestamp = getDisplayTimestamp(item.published_at, item.fetched_at);
  return {
    id: `news-${item.canonical_url || String(item.news_item_id)}`,
    source:
      (typeof item.source_name === 'string' && item.source_name.trim()) ||
      (typeof item.source_domain === 'string' && item.source_domain.trim()) ||
      'News',
    headline: (typeof item.headline === 'string' && item.headline) || '',
    description:
      (typeof item.summary_short === 'string' && item.summary_short.trim()) ||
      undefined,
    date: timestamp,
    time: getTimeText(timestamp),
    url: item.canonical_url,
  };
};

const mapEventRow = (event: StocksEvents): NewsSectionItem => {
  const date = event.event_time || '';
  return {
    id: `event-${String(event.event_id)}`,
    source: event.event_source || event.event_type || 'Event',
    headline: event.event_description || '',
    date,
    time: getTimeText(date),
  };
};

const NewsSection = ({ filters, selectedStock }: NewsSectionProps) => {
  const styles = useNewsSectionStyles();
  const [activeTab, setActiveTab] = useState<NewsTab>('news');
  const stockId = selectedStock?.stock_id || 0;

  const startDate = useMemo(() => toStartIso(filters.fromDate), [filters.fromDate]);
  const endDate = useMemo(() => toEndIso(filters.toDate), [filters.toDate]);

  const {
    data: causalityNews = [],
    total: newsTotal,
    isLoading: isNewsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useStockCausalityNewsFeed(stockId, 100, !!stockId, {
    tab: 'direct',
    startDate,
    endDate,
    includeTotal: false,
  });

  const { data: stockEvents = [], isLoading: isEventsLoading } = useStocksEvents(
    stockId,
    !!stockId
  );

  const newsItems = useMemo<NewsSectionItem[]>(() => {
    const seen = new Set<string>();
    return causalityNews
      .filter((item) => {
        const url =
          typeof item.canonical_url === 'string' ? item.canonical_url.trim() : '';
        const key = url || `news_item_id:${String(item.news_item_id)}`;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map(mapNewsRow)
      .filter((item) => matchesNewsSearch(item, filters.newsSearch))
      .sort((a, b) => sortTimeFromRawTimestamp(b.date) - sortTimeFromRawTimestamp(a.date));
  }, [causalityNews, filters.newsSearch]);

  const eventItems = useMemo<NewsSectionItem[]>(() => {
    const seen = new Set<number>();
    return stockEvents
      .filter((event) => {
        if (!event.event_id || seen.has(event.event_id)) return false;
        seen.add(event.event_id);
        return true;
      })
      .map(mapEventRow)
      .filter((item) => isWithinDateRange(item.date, startDate, endDate))
      .filter((item) => matchesNewsSearch(item, filters.newsSearch))
      .sort((a, b) => sortTimeFromRawTimestamp(b.date) - sortTimeFromRawTimestamp(a.date));
  }, [stockEvents, startDate, endDate, filters.newsSearch]);

  const eventsTotal = useMemo(() => {
    const seen = new Set<number>();
    return stockEvents.filter((event) => {
      if (!event.event_id || seen.has(event.event_id)) return false;
      seen.add(event.event_id);
      return isWithinDateRange(event.event_time || '', startDate, endDate);
    }).length;
  }, [stockEvents, startDate, endDate]);

  const items = activeTab === 'news' ? newsItems : eventItems;
  const isLoading = activeTab === 'news' ? isNewsLoading : isEventsLoading;
  const activeCount = activeTab === 'news' ? newsTotal : eventsTotal;
  const activeCountLabel = activeTab === 'news' ? 'News' : 'Events';
  const activeCountSuffix = activeTab === 'news' && hasNextPage ? '+' : '';

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (activeTab !== 'news') return;
    const target = event.currentTarget;
    const distanceFromBottom =
      target.scrollHeight - target.scrollTop - target.clientHeight;
    if (distanceFromBottom < 160 && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <Box sx={styles.container}>
      <Box sx={styles.headerRow}>
        <Box>
          <Box sx={styles.titleWithCounts}>
            <Typography variant="h5" sx={styles.sectionTitle}>
              {selectedStock?.ticker || COMPONENT_LABELS.NEWS}
            </Typography>
            {selectedStock && (
              <Box sx={styles.countGroup}>
                <Typography variant="body2" sx={styles.countPill}>
                  {activeCount}
                  {activeCountSuffix} {activeCountLabel}
                </Typography>
              </Box>
            )}
          </Box>
          {selectedStock?.company_name && (
            <Typography variant="body2" sx={styles.sectionSubtitle}>
              {selectedStock.company_name}
            </Typography>
          )}
        </Box>
        <ToggleButtonGroup
          value={activeTab}
          exclusive
          onChange={(_event, value: NewsTab | null) => {
            if (value) setActiveTab(value);
          }}
          sx={styles.tabGroup}
        >
          <ToggleButton value="news" sx={styles.tabButton}>
            News
          </ToggleButton>
          <ToggleButton value="events" sx={styles.tabButton}>
            Events
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>
      <Box sx={styles.divider} />
      <Box sx={styles.list} onScroll={handleScroll}>
        {!selectedStock && (
          <Typography sx={styles.statusText}>
            Select a stock to view news and events.
          </Typography>
        )}
        {selectedStock && isLoading && (
          <Typography sx={styles.statusText}>Loading...</Typography>
        )}
        {selectedStock && !isLoading && items.length === 0 && (
          <Typography sx={styles.statusText}>
            No {activeTab} found for the selected filters.
          </Typography>
        )}
        {selectedStock &&
          !isLoading &&
          items.map((item) => {
            const isClickable = !!item.url;
            return (
              <Box
                key={item.id}
                component={isClickable ? 'a' : 'div'}
                href={isClickable ? item.url || undefined : undefined}
                target={isClickable ? '_blank' : undefined}
                rel={isClickable ? 'noopener noreferrer' : undefined}
                sx={styles.item}
              >
                <Box sx={styles.itemContent}>
                  <Typography variant="body2" sx={styles.source}>
                    {item.source}
                  </Typography>
                  <Typography variant="body1" sx={styles.headline}>
                    {item.headline}
                  </Typography>
                  {item.description && (
                    <Typography variant="body2" sx={styles.description}>
                      {item.description}
                    </Typography>
                  )}
                </Box>
                <Typography variant="body2" sx={styles.dateText}>
                  {formatShortDate(item.date)} {item.time}
                </Typography>
              </Box>
            );
          })}
        {isFetchingNextPage && activeTab === 'news' && (
          <Typography sx={{ color: alpha(themeColors.white, 0.65), py: 2 }}>
            Loading more...
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default NewsSection;

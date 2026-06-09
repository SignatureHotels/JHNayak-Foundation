import { Fragment, useMemo, useState } from 'react';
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
} from '@ef-workspace/shared-utility';
import { useStockCausalityNewsFeed } from '../../../../api-hooks/insights/useStockCausalityNewsFeed';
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

const getItemDedupeKey = (item: NewsSectionItem) => {
  const url = typeof item.url === 'string' ? item.url.trim().toLowerCase() : '';
  if (url) return `url:${url}`;
  return `item:${item.source}|${item.headline}|${item.date}`.toLowerCase();
};

const urlRegex = /(https?:\/\/[^\s<>"']+)/g;
const trailingUrlPunctuationRegex = /[),.;:\]}]+$/;

const renderTextWithLinks = (
  text: string,
  linkStyles: ReturnType<typeof useNewsSectionStyles>['descriptionLink']
) =>
  text.split(urlRegex).map((part, index) => {
    urlRegex.lastIndex = 0;
    if (!urlRegex.test(part)) {
      return <Fragment key={`${part}-${index}`}>{part}</Fragment>;
    }

    urlRegex.lastIndex = 0;
    const trailingPunctuation = part.match(trailingUrlPunctuationRegex)?.[0] || '';
    const url = trailingPunctuation
      ? part.slice(0, -trailingPunctuation.length)
      : part;

    return (
      <Fragment key={`${url}-${index}`}>
        <Box
          component="a"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          sx={linkStyles}
        >
          {url}
        </Box>
        {trailingPunctuation}
      </Fragment>
    );
  });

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

const mapEventRow = (item: StockCausalityNewsFeed): NewsSectionItem => {
  const timestamp = getDisplayTimestamp(item.published_at, item.fetched_at);
  return {
    id: `event-${item.canonical_url || String(item.news_item_id)}`,
    source:
      (typeof item.source_name === 'string' && item.source_name.trim()) ||
      (typeof item.source_domain === 'string' && item.source_domain.trim()) ||
      'Event',
    headline: (typeof item.headline === 'string' && item.headline) || '',
    description:
      (typeof item.summary_short === 'string' && item.summary_short.trim()) ||
      undefined,
    date: timestamp,
    time: getTimeText(timestamp),
    url: item.canonical_url,
  };
};

const NewsSection = ({ filters, selectedStock }: NewsSectionProps) => {
  const styles = useNewsSectionStyles();
  const [activeTab, setActiveTab] = useState<NewsTab>('all');
  const stockId = selectedStock?.stock_id || 0;

  const startDate = useMemo(() => toStartIso(filters.fromDate), [filters.fromDate]);
  const endDate = useMemo(() => toEndIso(filters.toDate), [filters.toDate]);

  const {
    data: causalityNews = [],
    total: newsTotal,
    isLoading: isNewsLoading,
    fetchNextPage: fetchNextNewsPage,
    hasNextPage: hasNextNewsPage,
    isFetchingNextPage: isFetchingNextNewsPage,
  } = useStockCausalityNewsFeed(stockId, 100, !!stockId, {
    tab: 'direct',
    startDate,
    endDate,
    includeTotal: false,
  });

  const {
    data: causalityEvents = [],
    total: eventsTotal,
    isLoading: isEventsLoading,
    fetchNextPage: fetchNextEventsPage,
    hasNextPage: hasNextEventsPage,
    isFetchingNextPage: isFetchingNextEventsPage,
  } = useStockCausalityNewsFeed(stockId, 100, !!stockId, {
    tab: 'events',
    startDate,
    endDate,
    includeTotal: false,
  });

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
      .filter((item) => isWithinDateRange(item.date, startDate, endDate))
      .filter((item) => matchesNewsSearch(item, filters.newsSearch))
      .sort((a, b) => sortTimeFromRawTimestamp(b.date) - sortTimeFromRawTimestamp(a.date));
  }, [causalityNews, endDate, filters.newsSearch, startDate]);

  const eventItems = useMemo<NewsSectionItem[]>(() => {
    const seen = new Set<string>();
    return causalityEvents
      .filter((item) => {
        const url =
          typeof item.canonical_url === 'string' ? item.canonical_url.trim() : '';
        const key = url || `news_item_id:${String(item.news_item_id)}`;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map(mapEventRow)
      .filter((item) => isWithinDateRange(item.date, startDate, endDate))
      .filter((item) => matchesNewsSearch(item, filters.newsSearch))
      .sort((a, b) => sortTimeFromRawTimestamp(b.date) - sortTimeFromRawTimestamp(a.date));
  }, [causalityEvents, endDate, filters.newsSearch, startDate]);

  const allItems = useMemo<NewsSectionItem[]>(() => {
    const seen = new Set<string>();
    return [...newsItems, ...eventItems]
      .filter((item) => {
        const key = getItemDedupeKey(item);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort(
        (a, b) => sortTimeFromRawTimestamp(b.date) - sortTimeFromRawTimestamp(a.date)
      );
  }, [eventItems, newsItems]);

  const items =
    activeTab === 'all' ? allItems : activeTab === 'news' ? newsItems : eventItems;
  const isLoading =
    activeTab === 'all'
      ? isNewsLoading || isEventsLoading
      : activeTab === 'news'
        ? isNewsLoading
        : isEventsLoading;
  const activeCount =
    activeTab === 'all'
      ? newsTotal + eventsTotal
      : activeTab === 'news'
        ? newsTotal
        : eventsTotal;
  const activeCountLabel =
    activeTab === 'all' ? 'All' : activeTab === 'news' ? 'News' : 'Events';
  const activeHasNextPage =
    activeTab === 'all'
      ? hasNextNewsPage || hasNextEventsPage
      : activeTab === 'news'
        ? hasNextNewsPage
        : hasNextEventsPage;
  const activeIsFetchingNextPage =
    activeTab === 'all'
      ? isFetchingNextNewsPage || isFetchingNextEventsPage
      : activeTab === 'news'
        ? isFetchingNextNewsPage
        : isFetchingNextEventsPage;
  const activeCountSuffix = activeHasNextPage ? '+' : '';

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const distanceFromBottom =
      target.scrollHeight - target.scrollTop - target.clientHeight;
    if (
      distanceFromBottom < 160 &&
      activeHasNextPage &&
      !activeIsFetchingNextPage
    ) {
      if (activeTab === 'all') {
        if (hasNextNewsPage && !isFetchingNextNewsPage) fetchNextNewsPage();
        if (hasNextEventsPage && !isFetchingNextEventsPage) fetchNextEventsPage();
      } else if (activeTab === 'news') {
        fetchNextNewsPage();
      } else {
        fetchNextEventsPage();
      }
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
          <ToggleButton value="all" sx={styles.tabButton}>
            All
          </ToggleButton>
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
                component="div"
                role={isClickable ? 'link' : undefined}
                tabIndex={isClickable ? 0 : undefined}
                onClick={() => {
                  if (item.url) window.open(item.url, '_blank', 'noopener,noreferrer');
                }}
                onKeyDown={(event) => {
                  if (!item.url || (event.key !== 'Enter' && event.key !== ' ')) return;
                  event.preventDefault();
                  window.open(item.url, '_blank', 'noopener,noreferrer');
                }}
                sx={{ ...styles.item, ...(!isClickable ? styles.nonClickableItem : {}) }}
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
                      {renderTextWithLinks(item.description, styles.descriptionLink)}
                    </Typography>
                  )}
                </Box>
                <Typography variant="body2" sx={styles.dateText}>
                  {formatShortDate(item.date)} {item.time}
                </Typography>
              </Box>
            );
          })}
        {activeIsFetchingNextPage && (
          <Typography sx={{ color: alpha(themeColors.white, 0.65), py: 2 }}>
            Loading more...
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default NewsSection;

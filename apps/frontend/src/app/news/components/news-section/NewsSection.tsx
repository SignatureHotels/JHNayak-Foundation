import { Fragment, useMemo, useState } from 'react';
import {
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  alpha,
} from '@mui/material';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { useNewsFeed } from '../../../../api-hooks/news/useNewsFeed';
import { formatShortDate } from '../../../../utils';
import {
  mapNewsFeedItemToListItem,
  matchesNewsFeedSearch,
  newsTabToFeedKind,
  sortTimeFromNewsFeedItem,
  textContainsUrl,
} from '../../../../utils/news-feed';
import { themeColors } from '../../../../theme/palette';
import { NewsFilters, NewsTab } from '../../utils/types';
import { COMPONENT_LABELS } from '../../utils/constants';
import { useNewsSectionStyles } from './NewsSection.styles';

interface NewsSectionProps {
  filters: NewsFilters;
  selectedStock: PortfolioStocksDetails | null;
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

const NewsSection = ({ filters, selectedStock }: NewsSectionProps) => {
  const styles = useNewsSectionStyles();
  const [activeTab, setActiveTab] = useState<NewsTab>('all');
  const stockId = selectedStock?.stock_id || 0;

  const startDate = useMemo(() => toStartIso(filters.fromDate), [filters.fromDate]);
  const endDate = useMemo(() => toEndIso(filters.toDate), [filters.toDate]);
  const feedKind = newsTabToFeedKind(activeTab);

  const {
    data: feedItems = [],
    total,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useNewsFeed(100, !!stockId, {
    scope: 'stock',
    stockId,
    kind: feedKind,
    startDate,
    endDate,
    search: filters.newsSearch.trim() || undefined,
    includeTotal: false,
  });

  const items = useMemo(() => {
    const seen = new Set<string>();
    return feedItems
      .filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      })
      .sort((a, b) => sortTimeFromNewsFeedItem(b) - sortTimeFromNewsFeedItem(a))
      .map(mapNewsFeedItemToListItem)
      .filter((item) => matchesNewsFeedSearch(item, filters.newsSearch));
  }, [feedItems, filters.newsSearch]);

  const activeCountLabel =
    activeTab === 'all' ? 'All' : activeTab === 'news' ? 'News' : 'Events';
  const activeCountSuffix = hasNextPage ? '+' : '';

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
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
                  {total}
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
                    {item.sourceIsLinkable && item.url ? (
                      <Box
                        component="a"
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        sx={styles.descriptionLink}
                      >
                        {item.source}
                      </Box>
                    ) : (
                      item.source
                    )}
                  </Typography>
                  <Typography variant="body1" sx={styles.headline}>
                    {textContainsUrl(item.headline)
                      ? renderTextWithLinks(item.headline, styles.descriptionLink)
                      : item.headline}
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
        {isFetchingNextPage && (
          <Typography sx={{ color: alpha(themeColors.white, 0.65), py: 2 }}>
            Loading more...
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default NewsSection;

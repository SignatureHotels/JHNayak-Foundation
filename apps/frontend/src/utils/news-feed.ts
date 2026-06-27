import { NewsFeedItem, NewsFeedKindParam } from '@ef-workspace/shared-utility';
import { parseCalendarDateFromTimestampText } from './formater/formatDate';

const embeddedUrlRegex = /(https?:\/\/[^\s<>"']+)/;

const isHttpUrl = (value: string) => /^https?:\/\//i.test(value.trim());

const hostnameFromUrl = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./i, '');
  } catch {
    return '';
  }
};

const stripTrailingUrlPunctuation = (url: string) =>
  url.replace(/[),.;:\]}]+$/, '');

const normalizeSourceLabel = (value: string, fallback: string) => {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (isHttpUrl(trimmed)) {
    return hostnameFromUrl(trimmed) || fallback;
  }
  return trimmed;
};

export const extractFirstUrlFromText = (text?: string | null): string | null => {
  if (!text?.trim()) return null;
  const match = text.match(embeddedUrlRegex);
  if (!match?.[0]) return null;
  return stripTrailingUrlPunctuation(match[0]);
};

export const resolveNewsFeedItemUrl = (item: NewsFeedItem): string | null => {
  const canonical = item.canonical_url?.trim();
  if (canonical) return canonical;
  return (
    extractFirstUrlFromText(item.summary_short) ||
    extractFirstUrlFromText(item.headline) ||
    null
  );
};

export const newsFeedDisplayTimestamp = (item: NewsFeedItem): string => {
  const pub =
    typeof item.published_at === 'string' ? item.published_at.trim() : '';
  const fet = typeof item.fetched_at === 'string' ? item.fetched_at.trim() : '';
  return pub || fet || '';
};

export const sortTimeFromNewsFeedItem = (item: NewsFeedItem): number => {
  const raw = newsFeedDisplayTimestamp(item);
  if (!raw) return 0;
  const cal = parseCalendarDateFromTimestampText(raw);
  if (cal) return cal.getTime();
  const t = new Date(raw).getTime();
  return Number.isNaN(t) ? 0 : t;
};

export const newsFeedSourceLabel = (item: NewsFeedItem): string => {
  const fallback =
    item.source_type === 'stocks_event'
      ? 'Price event'
      : item.kind === 'event'
        ? 'Event'
        : item.kind === 'announcement'
          ? 'Announcement'
          : 'News';
  const name =
    typeof item.source_name === 'string' ? item.source_name.trim() : '';
  const domain =
    typeof item.source_domain === 'string' ? item.source_domain.trim() : '';
  if (name) return normalizeSourceLabel(name, fallback);
  if (domain) return normalizeSourceLabel(domain, fallback);
  return fallback;
};

const newsFeedDisplayHeadline = (item: NewsFeedItem): string => {
  const headline = item.headline?.trim() || '';
  const description = item.summary_short?.trim() || '';

  if (headline && isHttpUrl(headline)) {
    if (description && !isHttpUrl(description)) return description;
    return hostnameFromUrl(headline) || 'Event';
  }

  if (!headline && description) {
    return isHttpUrl(description)
      ? hostnameFromUrl(description) || 'Event'
      : description;
  }

  return headline || 'Event';
};

const sourceWasUrl = (item: NewsFeedItem) => {
  const name = item.source_name?.trim() || '';
  const domain = item.source_domain?.trim() || '';
  return isHttpUrl(name) || isHttpUrl(domain);
};

const newsFeedDisplayDescription = (
  item: NewsFeedItem,
  headline: string
): string | undefined => {
  const description = item.summary_short?.trim() || '';
  if (!description || description === headline) return undefined;
  return description;
};

export const textContainsUrl = (text: string) => embeddedUrlRegex.test(text);

export const newsFeedTimeText = (item: NewsFeedItem): string => {
  const raw = newsFeedDisplayTimestamp(item);
  if (!raw) return '';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export interface NewsFeedListItem {
  id: string;
  source: string;
  headline: string;
  description?: string;
  date: string;
  time?: string;
  url?: string | null;
  sourceIsLinkable?: boolean;
}

export const mapNewsFeedItemToListItem = (
  item: NewsFeedItem
): NewsFeedListItem => {
  const timestamp = newsFeedDisplayTimestamp(item);
  const headline = newsFeedDisplayHeadline(item);
  const url = resolveNewsFeedItemUrl(item);
  return {
    id: `${item.kind}-${item.id}`,
    source: newsFeedSourceLabel(item),
    headline,
    description: newsFeedDisplayDescription(item, headline),
    date: timestamp,
    time: newsFeedTimeText(item),
    url,
    sourceIsLinkable: sourceWasUrl(item) && !!url,
  };
};

/** Alias for insights Events cards (same shape as list items). */
export const mapNewsFeedItemToEventData = mapNewsFeedItemToListItem;

export const matchesNewsFeedSearch = (
  item: NewsFeedListItem,
  search: string
): boolean => {
  const query = search.trim().toLowerCase();
  if (!query) return true;
  return [item.source, item.headline, item.description, item.date, item.url]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(query));
};

export const newsTabToFeedKind = (
  tab: 'all' | 'news' | 'events'
): NewsFeedKindParam => {
  if (tab === 'news') return 'news';
  if (tab === 'events') return 'events';
  return 'all';
};

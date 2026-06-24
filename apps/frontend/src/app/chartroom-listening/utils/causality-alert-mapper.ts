import {
  ChatroomStocksAlerts,
  NewsFeedItem,
  StockCausalityNewsFeed,
} from '@ef-workspace/shared-utility';
import {
  mapNewsFeedItemToListItem,
  newsFeedDisplayTimestamp,
} from '../../../utils/news-feed';

const MAX_INT32 = 2147483647;

const alertTypeFromNewsFeedItem = (
  item: NewsFeedItem
): 'NEWS' | 'EVENT' | 'COMPANY_ANNOUNCEMENT' => {
  if (item.kind === 'event') return 'EVENT';
  if (item.kind === 'announcement') return 'COMPANY_ANNOUNCEMENT';
  return 'NEWS';
};

/** Stable numeric id for list keys / selection (fits ChatroomStocksAlerts.alert_id). */
export function stableAlertIdFromCausalityRow(
  row: StockCausalityNewsFeed
): number {
  const raw = row.news_item_id;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.floor(Math.abs(raw)) % MAX_INT32 || 1;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (/^\d+$/.test(trimmed)) {
      const n = parseInt(trimmed, 10);
      if (Number.isFinite(n)) return Math.abs(n) % MAX_INT32 || 1;
    }
  }
  const basis = `${row.canonical_url ?? ''}\0${String(raw)}\0${row.headline ?? ''}`;
  let h = 2166136261;
  for (let i = 0; i < basis.length; i++) {
    h ^= basis.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0) % MAX_INT32 || 1;
}

export function mapNewsFeedItemToChatroomAlert(
  item: NewsFeedItem
): ChatroomStocksAlerts & { summary_short?: string } {
  const listItem = mapNewsFeedItemToListItem(item);
  const alertDate = newsFeedDisplayTimestamp(item) || new Date(0).toISOString();
  const createdAt = item.fetched_at?.trim() || item.published_at?.trim() || alertDate;
  const ticker = item.ticker?.trim() || '';

  return {
    alert_id: stableAlertIdFromNewsFeedItem(item),
    stock_id: item.stock_id,
    stock_symbol: ticker,
    alert_type: alertTypeFromNewsFeedItem(item),
    description: listItem.headline,
    source: listItem.source,
    alert_date: alertDate,
    severity: 'Medium',
    url: listItem.url || '',
    status: '',
    created_at: createdAt,
    summary_short: listItem.description,
  };
}

function stableAlertIdFromNewsFeedItem(item: NewsFeedItem): number {
  const raw = item.news_item_id;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.floor(Math.abs(raw)) % MAX_INT32 || 1;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (/^\d+$/.test(trimmed)) {
      const n = parseInt(trimmed, 10);
      if (Number.isFinite(n)) return Math.abs(n) % MAX_INT32 || 1;
    }
  }
  const basis = `${item.canonical_url ?? ''}\0${String(raw)}\0${item.headline ?? ''}`;
  let h = 2166136261;
  for (let i = 0; i < basis.length; i++) {
    h ^= basis.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0) % MAX_INT32 || 1;
}

export function mapCausalityNewsFeedToChatroomAlert(
  row: StockCausalityNewsFeed,
  alertType: 'NEWS' | 'COMPANY_ANNOUNCEMENT'
): ChatroomStocksAlerts & { summary_short?: string } {
  const pub =
    typeof row.published_at === 'string' ? row.published_at.trim() : '';
  const fet =
    typeof row.fetched_at === 'string' ? row.fetched_at.trim() : '';
  const alertDate = pub || fet || new Date(0).toISOString();
  const createdAt = fet || pub || alertDate;
  const headline =
    typeof row.headline === 'string' && row.headline.trim()
      ? row.headline.trim()
      : '';
  const source =
    (typeof row.source_name === 'string' && row.source_name.trim()) ||
    (typeof row.source_domain === 'string' && row.source_domain.trim()) ||
    '';
  const url =
    typeof row.canonical_url === 'string' && row.canonical_url.trim()
      ? row.canonical_url.trim()
      : '';
  const ticker =
    typeof row.ticker === 'string' && row.ticker.trim()
      ? row.ticker.trim()
      : '';

  return {
    alert_id: stableAlertIdFromCausalityRow(row),
    stock_id: row.stock_id,
    stock_symbol: ticker,
    alert_type: alertType,
    description: headline,
    source,
    alert_date: alertDate,
    severity: 'Medium',
    url,
    status: '',
    created_at: createdAt,
    summary_short:
      typeof row.summary_short === 'string' && row.summary_short.trim()
        ? row.summary_short.trim()
        : undefined,
  };
}

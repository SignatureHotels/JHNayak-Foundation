import {
  NewsFeedItem,
  NewsFeedItemKind,
  PortfolioStocksMarketNews,
  type CausalityNewsFeedRow,
  type MergedStockFeedRow,
  type StocksEventsRow,
} from '@ef-workspace/shared-utility';

export const resolveFiniteStockId = (
  value: unknown,
  fallback = 0
): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const deriveItemKind = (row: CausalityNewsFeedRow): NewsFeedItemKind => {
  const cat = String(row.news_category ?? '')
    .trim()
    .toLowerCase();
  const caus = String(row.causality_type ?? '')
    .trim()
    .toLowerCase();
  const src = String(row.source_type ?? '')
    .trim()
    .toLowerCase();
  if (cat === 'issuer_ir_events' && caus === 'direct_company_event') {
    return 'event';
  }
  if (src === 'exchange_announcement') {
    return 'announcement';
  }
  return 'news';
};

export const mapCausalityRowToNewsFeedItem = (
  row: CausalityNewsFeedRow,
  extras?: Partial<NewsFeedItem>
): NewsFeedItem => {
  const url =
    typeof row.canonical_url === 'string' ? row.canonical_url.trim() : '';
  const id = url || `news_item_id:${String(row.news_item_id)}`;
  const headline =
    typeof row.headline === 'string' && row.headline.trim()
      ? row.headline.trim()
      : '';

  return {
    id,
    kind: deriveItemKind(row),
    news_item_id: row.news_item_id ?? null,
    stock_id: resolveFiniteStockId(row.stock_id),
    ticker:
      typeof row.ticker === 'string' && row.ticker.trim()
        ? row.ticker.trim()
        : null,
    canonical_ticker:
      typeof row.canonical_ticker === 'string' && row.canonical_ticker.trim()
        ? row.canonical_ticker.trim()
        : null,
    company_name:
      typeof row.company_name === 'string' && row.company_name.trim()
        ? row.company_name.trim()
        : null,
    headline,
    summary_short:
      typeof row.summary_short === 'string' && row.summary_short.trim()
        ? row.summary_short.trim()
        : null,
    source_name:
      typeof row.source_name === 'string' && row.source_name.trim()
        ? row.source_name.trim()
        : null,
    source_domain:
      typeof row.source_domain === 'string' && row.source_domain.trim()
        ? row.source_domain.trim()
        : null,
    source_type:
      typeof row.source_type === 'string' && row.source_type.trim()
        ? row.source_type.trim()
        : null,
    published_at:
      typeof row.published_at === 'string' ? row.published_at : null,
    fetched_at: typeof row.fetched_at === 'string' ? row.fetched_at : null,
    canonical_url: url || null,
    sentiment_score:
      typeof row.sentiment_score === 'number' ? row.sentiment_score : null,
    sentiment_label:
      typeof row.sentiment_label === 'string' ? row.sentiment_label : null,
    portfolio_id: extras?.portfolio_id ?? null,
    news_id: extras?.news_id ?? null,
    user_id: extras?.user_id ?? null,
    market_name: extras?.market_name ?? null,
  };
};

export const mapStocksEventToNewsFeedItem = (
  row: StocksEventsRow,
  fallbackStockId?: number
): NewsFeedItem => {
  const eventTime =
    typeof row.event_time === 'string' ? row.event_time.trim() : '';
  const createdAt =
    typeof row.created_at === 'string' ? row.created_at.trim() : '';
  const description =
    typeof row.event_description === 'string'
      ? row.event_description.trim()
      : '';
  const eventType =
    typeof row.event_type === 'string' ? row.event_type.trim() : '';
  const eventSource =
    typeof row.event_source === 'string' ? row.event_source.trim() : '';
  const headline = description || eventType || 'Event';
  const sourceUrl = /^https?:\/\//i.test(eventSource) ? eventSource : '';
  const source = eventSource || eventType || 'Price event';

  return {
    id: `stocks_event:${String(row.event_id)}`,
    kind: 'event',
    news_item_id: row.event_id ?? null,
    stock_id: resolveFiniteStockId(row.stock_id, fallbackStockId ?? 0),
    ticker: typeof row.ticker === 'string' ? row.ticker.trim() || null : null,
    canonical_ticker: null,
    company_name: null,
    headline,
    summary_short:
      description && description !== headline ? description : null,
    source_name: source,
    source_domain: null,
    source_type: 'stocks_event',
    published_at: eventTime || createdAt || null,
    fetched_at: createdAt || eventTime || null,
    canonical_url: sourceUrl || null,
    sentiment_score: null,
    sentiment_label: null,
    portfolio_id: null,
    news_id: null,
    user_id: null,
    market_name: null,
  };
};

export const mapPortfolioNewsRowToFeedItem = (
  row: PortfolioStocksMarketNews,
  portfolioId: number
): NewsFeedItem => {
  const url = row.url?.trim() || '';
  const id = url || `news_id:${String(row.news_id)}`;
  const srcType = row.source_type?.trim().toLowerCase() || '';
  const kind: NewsFeedItemKind =
    srcType === 'exchange_announcement' ? 'announcement' : 'news';

  return {
    id,
    kind,
    news_item_id: row.news_id ?? null,
    stock_id: resolveFiniteStockId(row.stock_id),
    ticker: row.stock_symbol?.trim() || row.canonical_ticker?.trim() || null,
    canonical_ticker: row.canonical_ticker?.trim() || null,
    company_name: row.stock_company?.trim() || null,
    headline: row.headline?.trim() || '',
    summary_short: row.description?.trim() || null,
    source_name: row.source?.trim() || null,
    source_domain: null,
    source_type: row.source_type?.trim() || null,
    published_at: row.published_date?.trim() || null,
    fetched_at: row.created_at?.trim() || null,
    canonical_url: url || null,
    sentiment_score:
      typeof row.sentiment_score === 'number' ? row.sentiment_score : null,
    sentiment_label: row.sentiment_label?.trim() || null,
    portfolio_id: portfolioId,
    news_id: row.news_id ?? null,
    user_id: row.user_id ?? null,
    market_name: row.market_name?.trim() || null,
  };
};

export const mapMergedStockFeedRow = (
  row: MergedStockFeedRow,
  fallbackStockId: number
): NewsFeedItem =>
  row.src === 'stocks_event'
    ? mapStocksEventToNewsFeedItem(row, fallbackStockId)
    : mapCausalityRowToNewsFeedItem(row);

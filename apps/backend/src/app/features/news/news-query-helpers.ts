/**
 * SQL builders for `semantic_db.vw_stock_causality_news_feed`.
 * Shared by the news module and legacy insights tab filters.
 */

import { BadRequestException } from '@nestjs/common';
import { sql, type SQL } from 'drizzle-orm';
import {
  CAUSALITY_NEWS_FEED_API_COLUMNS,
  CAUSALITY_NEWS_PORTFOLIO_COLUMNS,
  STOCKS_EVENTS_COLUMNS,
  type NewsFeedKindParam,
} from '@ef-workspace/shared-utility';

export {
  CAUSALITY_NEWS_FEED_API_COLUMNS,
  CAUSALITY_NEWS_PORTFOLIO_COLUMNS,
  STOCKS_EVENTS_COLUMNS,
} from '@ef-workspace/shared-utility';

/** Tab / filter for `vw_stock_causality_news_feed` (legacy insights `tab` param). */
export const CAUSALITY_NEWS_FEED_TABS = [
  'direct',
  'google',
  'bing',
  'yahoo',
  'ir',
  'exchange',
  'announcements',
  'market_news',
  'events',
] as const;

export type CausalityNewsFeedTab = (typeof CAUSALITY_NEWS_FEED_TABS)[number];

const RSS_TAB_SOURCE: Record<'google' | 'bing' | 'yahoo', string> = {
  google: 'google_rss',
  bing: 'bing_rss',
  yahoo: 'yahoo_finance_rss',
};

function normTextEq(column: string, value: string): SQL {
  return sql`LOWER(TRIM(COALESCE(${sql.raw(column)}, ''))) = ${value}`;
}

function normTextDistinctFrom(column: string, value: string): SQL {
  return sql`LOWER(TRIM(COALESCE(${sql.raw(column)}, ''))) IS DISTINCT FROM ${value}`;
}

function normTextIn(column: string, values: readonly string[]): SQL {
  const literals = values.map((value) => sql`${value}`);
  return sql`LOWER(TRIM(COALESCE(${sql.raw(column)}, ''))) IN (${sql.join(
    literals,
    sql`, `
  )})`;
}

function joinSqlAnd(conditions: SQL[]): SQL {
  return sql.join(conditions, sql` AND `);
}

function columnListSql(columns: readonly string[], alias?: string): SQL {
  const prefix = alias ? `${alias}.` : '';
  return sql.raw(columns.map((column) => `${prefix}${column}`).join(',\n  '));
}

export const causalityNewsFeedSelectSql = (alias?: string) =>
  columnListSql(CAUSALITY_NEWS_FEED_API_COLUMNS, alias);

export const causalityNewsPortfolioSelectSql = (alias?: string) =>
  columnListSql(CAUSALITY_NEWS_PORTFOLIO_COLUMNS, alias);

export const stocksEventsSelectSql = (alias?: string) =>
  columnListSql(STOCKS_EVENTS_COLUMNS, alias);

/** Columns needed for stock feed API mapping (excludes heavy JSON e.g. ai_evidence). */
export const CAUSALITY_NEWS_FEED_SELECT_SQL = causalityNewsFeedSelectSql();

export const STOCKS_EVENTS_SELECT_SQL = stocksEventsSelectSql();

const PORTFOLIO_SENTIMENT_SCORE_EXPR = (alias: string) => `
  CASE
    WHEN trim(both ' ' from coalesce(${alias}.sentiment_score::text, '')) ~ '^[-+]?[0-9]+(\\.[0-9]+)?([eE][-+]?[0-9]+)?$'
    THEN trim(both ' ' from ${alias}.sentiment_score::text)::double precision
    ELSE 0::double precision
  END AS sentiment_score`;

/** Inner LATERAL select: portfolio display columns + normalized sentiment + sort key. */
export const portfolioLateralInnerSelectSql = (alias = 'cf') => {
  const cols = CAUSALITY_NEWS_PORTFOLIO_COLUMNS.filter(
    (column) => column !== 'sentiment_score'
  );
  const prefixed = cols.map((column) => `${alias}.${column}`).join(',\n              ');
  return sql.raw(`
              ${prefixed},
              ${PORTFOLIO_SENTIMENT_SCORE_EXPR(alias)},
              COALESCE(${alias}.published_at, ${alias}.fetched_at) AS sort_ts`);
};

/** Outer pass-through from LATERAL subquery alias `x`. */
export const PORTFOLIO_LATERAL_OUTER_SELECT_SQL = columnListSql(
  [...CAUSALITY_NEWS_PORTFOLIO_COLUMNS, 'sort_ts'],
  'x'
);

const mergedCausalityColumnList = CAUSALITY_NEWS_FEED_API_COLUMNS.join(',\n  ');
const mergedStocksEventTailColumns = STOCKS_EVENTS_COLUMNS.filter(
  (column) => column !== 'stock_id' && column !== 'ticker'
);
const mergedStocksEventTailList = mergedStocksEventTailColumns.join(',\n  ');

export const MERGED_CAUSALITY_BRANCH_SELECT_SQL = sql.raw(`
  'causality'::text AS src,
  ${mergedCausalityColumnList},
  NULL::integer AS event_id,
  NULL::timestamptz AS event_time,
  NULL::text AS event_type,
  NULL::text AS event_description,
  NULL::text AS event_source,
  NULL::timestamptz AS created_at,
  sort_ts
`);

/** Stocks-event branch: raw event fields only; mapper builds headline/url. */
export const MERGED_STOCKS_EVENT_BRANCH_SELECT_SQL = sql.raw(`
  'stocks_event'::text AS src,
  event_id AS news_item_id,
  stock_id,
  ticker,
  NULL::text AS canonical_ticker,
  NULL::text AS company_name,
  NULL::text AS headline,
  NULL::text AS summary_short,
  NULL::text AS source_name,
  NULL::text AS source_domain,
  'stocks_event'::text AS source_type,
  NULL::timestamptz AS published_at,
  NULL::timestamptz AS fetched_at,
  NULL::text AS canonical_url,
  NULL::double precision AS sentiment_score,
  NULL::text AS sentiment_label,
  NULL::text AS news_category,
  NULL::text AS causality_type,
  ${mergedStocksEventTailList},
  sort_ts
`);

const EXCHANGE_FILING_FILTERS: SQL[] = [
  normTextEq('source_type', 'exchange_announcement'),
];

const NEWS_TAB_FILTERS: SQL[] = [
  normTextDistinctFrom('source_type', 'exchange_announcement'),
  sql`NOT (
    ${normTextEq('news_category', 'issuer_ir_events')}
    AND ${normTextEq('causality_type', 'direct_company_event')}
  )`,
];

const EVENTS_TAB_FILTERS: SQL[] = [
  normTextIn('news_category', ['issuer_ir_events']),
  normTextEq('causality_type', 'direct_company_event'),
];

export const CAUSALITY_NEWS_FEED_TAB_FILTERS: Record<
  CausalityNewsFeedTab,
  SQL[]
> = {
  direct: NEWS_TAB_FILTERS,
  google: [normTextEq('source_type', RSS_TAB_SOURCE.google)],
  bing: [normTextEq('source_type', RSS_TAB_SOURCE.bing)],
  yahoo: [normTextEq('source_type', RSS_TAB_SOURCE.yahoo)],
  ir: [normTextIn('source_type', ['issuer_ir', 'issuer_newsroom'])],
  exchange: EXCHANGE_FILING_FILTERS,
  announcements: EXCHANGE_FILING_FILTERS,
  market_news: [normTextEq('source_type', 'market_news')],
  events: EVENTS_TAB_FILTERS,
};

function causalityNewsFeedBaseFilters(stockId: number): SQL[] {
  return [
    sql`stock_id = ${stockId}`,
    normTextEq('mapping_status', 'valid'),
    normTextEq('entity_type', 'stock'),
    normTextEq('relation_type', 'primary_stock'),
  ];
}

/** Base filters for portfolio / market multi-stock news (alias `cf`). */
export function causalityPrimaryStockNewsRowFilters(alias = 'cf'): SQL {
  return sql`LOWER(TRIM(COALESCE(${sql.raw(alias)}.mapping_status, ''))) = 'valid'
    AND LOWER(TRIM(COALESCE(${sql.raw(alias)}.entity_type, ''))) = 'stock'
    AND LOWER(TRIM(COALESCE(${sql.raw(alias)}.relation_type, ''))) = 'primary_stock'`;
}

function causalityNewsFeedDateRangeFilters(
  startDate?: string,
  endDate?: string
): SQL[] {
  const filters: SQL[] = [];
  const start = startDate?.trim();
  const end = endDate?.trim();

  if (start) {
    filters.push(
      sql`COALESCE(published_at, fetched_at) >= ${start}::timestamptz`
    );
  }
  if (end) {
    filters.push(
      sql`COALESCE(published_at, fetched_at) <= ${end}::timestamptz`
    );
  }

  return filters;
}

function buildAllKindFilter(): SQL {
  return sql`(
    (
      ${normTextDistinctFrom('source_type', 'exchange_announcement')}
      AND NOT (
        ${normTextEq('news_category', 'issuer_ir_events')}
        AND ${normTextEq('causality_type', 'direct_company_event')}
      )
    )
    OR (
      ${normTextIn('news_category', ['issuer_ir_events'])}
      AND ${normTextEq('causality_type', 'direct_company_event')}
    )
  )`;
}

export function buildStockNewsFeedKindFilters(kind: NewsFeedKindParam): SQL[] {
  switch (kind) {
    case 'news':
      return NEWS_TAB_FILTERS;
    case 'events':
      return EVENTS_TAB_FILTERS;
    case 'announcements':
      return EXCHANGE_FILING_FILTERS;
    case 'all':
      return [buildAllKindFilter()];
    default:
      return NEWS_TAB_FILTERS;
  }
}

export function buildNewsFeedSearchFilter(search?: string): SQL[] {
  const q = search?.trim();
  if (!q) return [];
  const pattern = `%${q}%`;
  return [
    sql`(
      headline ILIKE ${pattern}
      OR summary_short ILIKE ${pattern}
      OR source_name ILIKE ${pattern}
      OR source_domain ILIKE ${pattern}
      OR canonical_url ILIKE ${pattern}
    )`,
  ];
}

function stocksEventsDateRangeFilters(
  startDate?: string,
  endDate?: string
): SQL[] {
  const filters: SQL[] = [];
  const start = startDate?.trim();
  const end = endDate?.trim();

  if (start) {
    filters.push(sql`event_time >= ${start}::timestamptz`);
  }
  if (end) {
    filters.push(sql`event_time <= ${end}::timestamptz`);
  }

  return filters;
}

export function buildStocksEventsSearchFilter(search?: string): SQL[] {
  const q = search?.trim();
  if (!q) return [];
  const pattern = `%${q}%`;
  return [
    sql`(
      event_description ILIKE ${pattern}
      OR event_type ILIKE ${pattern}
      OR event_source ILIKE ${pattern}
      OR ticker ILIKE ${pattern}
    )`,
  ];
}

/** WHERE clause for `semantic_db.vw_stocks_events` (price / market events). */
export function buildStocksEventsWhereClause(
  stockId: number,
  startDate?: string,
  endDate?: string,
  search?: string
): SQL {
  return joinSqlAnd([
    sql`stock_id = ${stockId}`,
    ...stocksEventsDateRangeFilters(startDate, endDate),
    ...buildStocksEventsSearchFilter(search),
  ]);
}

export function parseNewsFeedKind(
  kind: string | undefined
): NewsFeedKindParam {
  const normalized = (kind ?? 'all').trim().toLowerCase();
  const allowed: readonly string[] = ['all', 'news', 'events', 'announcements'];
  if (allowed.includes(normalized)) {
    return normalized as NewsFeedKindParam;
  }
  throw new BadRequestException(
    `Invalid news feed kind "${kind ?? ''}". Allowed: ${allowed.join(', ')}`
  );
}

export function parseCausalityNewsFeedTab(
  tab: string | undefined
): CausalityNewsFeedTab {
  const normalized = (tab ?? 'direct').trim().toLowerCase();
  if ((CAUSALITY_NEWS_FEED_TABS as readonly string[]).includes(normalized)) {
    return normalized as CausalityNewsFeedTab;
  }
  throw new BadRequestException(
    `Invalid causality news feed tab "${tab ?? ''}". Allowed: ${CAUSALITY_NEWS_FEED_TABS.join(', ')}`
  );
}

export function causalityTabToNewsFeedKind(
  tab: CausalityNewsFeedTab
): NewsFeedKindParam {
  if (tab === 'direct') return 'news';
  if (tab === 'events') return 'events';
  if (tab === 'announcements') return 'announcements';
  return 'news';
}

export function buildCausalityNewsFeedWhereClause(
  stockId: number,
  tab: CausalityNewsFeedTab,
  startDate?: string,
  endDate?: string
): SQL {
  return joinSqlAnd([
    ...causalityNewsFeedBaseFilters(stockId),
    ...CAUSALITY_NEWS_FEED_TAB_FILTERS[tab],
    ...causalityNewsFeedDateRangeFilters(startDate, endDate),
  ]);
}

export function buildStockNewsFeedWhereClause(
  stockId: number,
  kind: NewsFeedKindParam,
  startDate?: string,
  endDate?: string,
  search?: string
): SQL {
  return joinSqlAnd([
    ...causalityNewsFeedBaseFilters(stockId),
    ...buildStockNewsFeedKindFilters(kind),
    ...causalityNewsFeedDateRangeFilters(startDate, endDate),
    ...buildNewsFeedSearchFilter(search),
  ]);
}

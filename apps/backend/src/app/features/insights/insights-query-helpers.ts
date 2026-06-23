/**
 * Pure SQL builder utilities for insights queries.
 * Side-effect-free — no DB access, no injection required.
 */

import { BadRequestException } from '@nestjs/common';
import { sql, type SQL } from 'drizzle-orm';

/** Tab / filter for `vw_stock_causality_news_feed` (see product spec). */
export const CAUSALITY_NEWS_FEED_TABS = [
  'direct',
  'google',
  'bing',
  'yahoo',
  'ir',
  'exchange',
  /** Exchange + issuer IR / newsroom (Chatroom “Announcements”). */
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

/** Compare a column to a literal after LOWER(TRIM(COALESCE(...))). */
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

function causalityNewsFeedBaseFilters(stockId: number): SQL[] {
  return [
    sql`stock_id = ${stockId}`,
    normTextEq('mapping_status', 'valid'),
    normTextEq('entity_type', 'stock'),
    normTextEq('relation_type', 'primary_stock'),
  ];
}

const EXCHANGE_FILING_FILTERS: SQL[] = [
  normTextEq('source_type', 'exchange_announcement'),
];

const CAUSALITY_NEWS_FEED_TAB_FILTERS: Record<CausalityNewsFeedTab, SQL[]> = {
  direct: [
    normTextDistinctFrom('source_type', 'exchange_announcement'),
    sql`NOT (
      ${normTextEq('news_category', 'issuer_ir_events')}
      AND ${normTextEq('causality_type', 'direct_company_event')}
    )`,
  ],
  google: [normTextEq('source_type', RSS_TAB_SOURCE.google)],
  bing: [normTextEq('source_type', RSS_TAB_SOURCE.bing)],
  yahoo: [normTextEq('source_type', RSS_TAB_SOURCE.yahoo)],
  ir: [normTextIn('source_type', ['issuer_ir', 'issuer_newsroom'])],
  exchange: EXCHANGE_FILING_FILTERS,
  announcements: EXCHANGE_FILING_FILTERS,
  market_news: [normTextEq('source_type', 'market_news')],
  events: [
    normTextIn('news_category', ['issuer_ir_events']),
    normTextEq('causality_type', 'direct_company_event'),
  ],
};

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

/**
 * WHERE clause for causality news feed: `mapping_status = valid`, always
 * `entity_type = stock` AND `relation_type = primary_stock`, plus tab-specific
 * `source_type` (see semantic_db.vw_stock_causality_news_feed spec).
 * Portfolio news (`getPortfolioNews` / `getUserPortfolioNews`) mirrors `tab=direct` for the same row shape.
 */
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

function timestampRangeFilters(
  column: string,
  startDate?: string,
  endDate?: string
): SQL[] {
  const filters: SQL[] = [];
  if (startDate) {
    filters.push(sql`${sql.raw(column)} >= ${startDate}::timestamp`);
  }
  if (endDate) {
    filters.push(sql`${sql.raw(column)} <= ${endDate}::timestamp`);
  }
  return filters;
}

export function buildStocksMarketAlertsWhereClause(
  stockId: number,
  alertTypes?: string[],
  startDate?: string,
  endDate?: string,
  excludeAlertTypes?: string[]
): SQL {
  const conditions: SQL[] = [sql`stock_id = ${stockId}`];

  if (Array.isArray(alertTypes) && alertTypes.length > 0) {
    const typeConditions = alertTypes.map(
      (type) => sql`UPPER(alert_type) = ${type.toUpperCase()}`
    );
    conditions.push(sql`(${sql.join(typeConditions, sql` OR `)})`);
  }

  if (Array.isArray(excludeAlertTypes) && excludeAlertTypes.length > 0) {
    const excludeConditions = excludeAlertTypes.map(
      (type) => sql`UPPER(alert_type) <> ${type.toUpperCase()}`
    );
    conditions.push(sql`(${sql.join(excludeConditions, sql` AND `)})`);
  }

  conditions.push(...timestampRangeFilters('alert_date', startDate, endDate));

  return joinSqlAnd(conditions);
}

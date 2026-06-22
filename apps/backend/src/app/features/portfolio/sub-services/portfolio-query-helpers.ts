/**
 * Pure SQL builder utilities shared across portfolio sub-services.
 * All functions are side-effect-free — no DB access, no injection required.
 */

import { Logger } from '@nestjs/common';
import { sql, type SQL } from 'drizzle-orm';
import {
  SCHEMA_NAMES,
  VIEW_NAMES,
} from '../../../common/database/constants';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Default shared portfolio id (IDOR guard + write-access logic). */
export const SHARED_PORTFOLIO_ID = 4;

// ---------------------------------------------------------------------------
// Misc utilities
// ---------------------------------------------------------------------------

/** Read a column from a raw SQL row when casing or driver shape differs. */
export function readPgRowField(
  row: Record<string, unknown>,
  ...fieldNames: string[]
): unknown {
  for (const name of fieldNames) {
    if (name in row) {
      const v = row[name];
      if (v !== undefined && v !== null) return v;
    }
  }
  const keys = Object.keys(row);
  for (const name of fieldNames) {
    const n = name.toLowerCase();
    const hit = keys.find((k) => k.toLowerCase() === n);
    if (hit !== undefined) {
      const v = row[hit];
      if (v !== undefined && v !== null) return v;
    }
  }
  return undefined;
}

export function checkPortfolioId(portfolioId: number): void {
  if (!portfolioId) {
    const { BadRequestException } = require('@nestjs/common');
    throw new BadRequestException('Portfolio ID is required');
  }
}

export function normalizePortfolioSymbol(s: string | null | undefined): string {
  if (s == null) return '';
  const t = s.trim();
  return t ? t.toUpperCase() : '';
}

export function inputMatchesStockRow(
  input: string,
  row: { ticker?: string | null; canonical_ticker?: string | null }
): boolean {
  const n = normalizePortfolioSymbol(input);
  if (!n) return false;
  return (
    n === normalizePortfolioSymbol(row.ticker) ||
    n === normalizePortfolioSymbol(row.canonical_ticker)
  );
}

// ---------------------------------------------------------------------------
// Debug / timing helpers
// ---------------------------------------------------------------------------

export function isPortfolioDebugLogsEnabled(): boolean {
  return process.env.PORTFOLIO_DEBUG_LOGS === 'true';
}

export function formatPortfolioDebugContext(
  context: Record<string, unknown> = {}
): string {
  return Object.entries(context)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        return `${key}=${value.length ? value.join('|') : '[]'}`;
      }
      return `${key}=${String(value)}`;
    })
    .join(' ');
}

export function logPortfolioDebug(logger: Logger, message: string): void {
  if (isPortfolioDebugLogsEnabled()) {
    logger.log(message);
  }
}

export async function withPortfolioTiming<T>(
  logger: Logger,
  operation: string,
  phase: string,
  context: Record<string, unknown>,
  work: () => Promise<T>
): Promise<T> {
  const startedAt = Date.now();
  const formattedContext = formatPortfolioDebugContext(context);
  logPortfolioDebug(
    logger,
    `[portfolio-debug] ${operation}.${phase}.start ${formattedContext}`
  );
  try {
    const result = await work();
    logPortfolioDebug(
      logger,
      `[portfolio-debug] ${operation}.${phase}.success durationMs=${
        Date.now() - startedAt
      } ${formattedContext}`
    );
    return result;
  } catch (error) {
    logger.error(
      `[portfolio-debug] ${operation}.${phase}.error durationMs=${
        Date.now() - startedAt
      } ${formattedContext}`,
      (error as { stack?: string })?.stack
    );
    throw error;
  }
}

export function getDbErrorDetails(error: unknown): string {
  const e = error as {
    message?: string;
    code?: string;
    detail?: string;
    schema?: string;
    table?: string;
    column?: string;
    constraint?: string;
  };
  return [
    `message=${e?.message ?? 'unknown'}`,
    `pgCode=${e?.code ?? 'n/a'}`,
    e?.detail ? `detail=${e.detail}` : undefined,
    e?.schema ? `schema=${e.schema}` : undefined,
    e?.table ? `table=${e.table}` : undefined,
    e?.column ? `column=${e.column}` : undefined,
    e?.constraint ? `constraint=${e.constraint}` : undefined,
  ]
    .filter(Boolean)
    .join(' ');
}

// ---------------------------------------------------------------------------
// Pure SQL builders
// ---------------------------------------------------------------------------

/**
 * Causality row filters for `portfolio / user market news`.
 * Matches Insights `tab=direct`: valid mapping, entity_type = stock, relation_type = primary_stock.
 */
export function causalityPrimaryStockNewsRowFilters(): SQL {
  return sql`LOWER(TRIM(COALESCE(cf.mapping_status, ''))) = 'valid'
    AND LOWER(TRIM(COALESCE(cf.entity_type, ''))) = 'stock'
    AND LOWER(TRIM(COALESCE(cf.relation_type, ''))) = 'primary_stock'`;
}

/** SQL: OR-match on country_name_display using resolved display labels. */
export function buildAssignedMarketDisplayClause(
  tableAlias: string,
  displayLabels: string[]
): SQL {
  const cd = `${tableAlias}.country_name_display`;
  const parts = displayLabels.map(
    (d) =>
      sql`upper(trim(COALESCE(${sql.raw(cd)}, ''))) = upper(trim(${d}))`
  );
  return sql`(${sql.join(parts, sql` OR `)})`;
}

/**
 * Market grid: country_name_display tab + optional assignment scope.
 * displayLabels === null → unrestricted. [] → no rows.
 */
export function buildVwStocksDetailsMarketFilter(
  country: string | undefined,
  displayLabels: string[] | null
): SQL {
  const c = (country || '').trim();
  const isGlobal = !c || c.toLowerCase() === 'global';

  let assignmentClause: SQL = sql``;
  if (displayLabels === null) {
    assignmentClause = sql``;
  } else if (displayLabels.length === 0) {
    assignmentClause = sql`AND FALSE`;
  } else {
    assignmentClause = sql`AND ${buildAssignedMarketDisplayClause(
      'v',
      displayLabels
    )}`;
  }

  let marketFilter: SQL = assignmentClause;
  if (!isGlobal) {
    marketFilter = sql`${marketFilter} AND v.country_name_display = ${c}`;
  }
  return marketFilter;
}

export function buildStocksGridOrderBySql(
  sortBy?: string,
  sortOrder?: string
): SQL {
  const direction =
    (sortOrder || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const sortMap: Record<string, string> = {
    canonical_ticker: 'COALESCE(t.canonical_ticker, t.ticker)',
    country_name_display: 't.country_name_display',
    company_name: 't.company_name',
    quantity: 't.quantity',
    last_price_usd: 't.last_price_usd',
    value_usd: 't.value_usd',
    position_value_local: 'COALESCE(t.value_local_curr, t.value_usd)',
    day_price_change_pct:
      'CASE WHEN t.yfinance_close_price_change_pct IS NOT NULL THEN t.yfinance_close_price_change_pct ELSE t.day_price_change_pct END',
    volume_30d: 't.volume_30d',
    sentiment_score: 't.sentiment_score',
    flag_type: 't.flag_type',
    priority: 'COALESCE(t.priority, 0)',
  };
  const sortExpr = sortBy ? sortMap[sortBy] : undefined;

  if (!sortExpr) {
    return sql`COALESCE(t.priority, 0) DESC, t.last_updated DESC NULLS LAST, t.stock_id DESC`;
  }
  return sql`${sql.raw(sortExpr)} ${sql.raw(
    direction
  )} NULLS LAST, t.last_updated DESC NULLS LAST, t.stock_id DESC`;
}

export function buildStocksGridSectorFilterSql(
  sectors?: string[],
  alias = 't'
): SQL {
  if (!sectors || sectors.length === 0) return sql``;
  return sql`AND COALESCE(${sql.raw(alias)}.sector, '') IN (${sql.join(
    sectors.map((s) => sql`${s}`),
    sql`, `
  )})`;
}

export function buildStocksGridSentimentFilterSql(
  sentiments?: string[],
  alias = 't'
): SQL {
  if (!sentiments || sentiments.length === 0) return sql``;
  const normalized = sentiments
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (normalized.length === 0) return sql``;

  const clauses: SQL[] = [];
  if (normalized.includes('bullish')) {
    clauses.push(
      sql`(LOWER(COALESCE(${sql.raw(alias)}.sentiment_label, '')) LIKE '%bullish%' OR LOWER(COALESCE(${sql.raw(alias)}.sentiment_label, '')) LIKE '%positive%' OR ${sql.raw(alias)}.sentiment_score > 0.1)`
    );
  }
  if (normalized.includes('bearish')) {
    clauses.push(
      sql`(LOWER(COALESCE(${sql.raw(alias)}.sentiment_label, '')) LIKE '%bearish%' OR LOWER(COALESCE(${sql.raw(alias)}.sentiment_label, '')) LIKE '%negative%' OR ${sql.raw(alias)}.sentiment_score < -0.1)`
    );
  }
  if (normalized.includes('neutral')) {
    clauses.push(
      sql`((LOWER(COALESCE(${sql.raw(alias)}.sentiment_label, '')) NOT LIKE '%bullish%' AND LOWER(COALESCE(${sql.raw(alias)}.sentiment_label, '')) NOT LIKE '%positive%' AND LOWER(COALESCE(${sql.raw(alias)}.sentiment_label, '')) NOT LIKE '%bearish%' AND LOWER(COALESCE(${sql.raw(alias)}.sentiment_label, '')) NOT LIKE '%negative%') AND (${sql.raw(alias)}.sentiment_score IS NULL OR (${sql.raw(alias)}.sentiment_score >= -0.1 AND ${sql.raw(alias)}.sentiment_score <= 0.1)))`
    );
  }
  if (clauses.length === 0) return sql``;
  return sql`AND (${sql.join(clauses, sql` OR `)})`;
}

export function buildNewsSourceTypeFilterSql(
  sourceTypes?: string[],
  alias = 'cf'
): SQL {
  const normalized = (sourceTypes || [])
    .map((st) => st.trim().toLowerCase())
    .filter((st) => st && st !== 'all');
  if (normalized.length === 0) return sql``;
  return sql`AND LOWER(TRIM(COALESCE(${sql.raw(alias)}.source_type, ''))) IN (${sql.join(
    normalized.map((st) => sql`${st}`),
    sql`, `
  )})`;
}

/**
 * CTE: eligible stocks from the current user's portfolios + the shared default portfolio.
 * Used by market-page news, alerts, and earnings queries.
 */
export function buildUserPortfolioEligibleStocksCte(
  userId: number,
  countryName?: string,
  displayLabels?: string[] | null,
  sectors?: string[],
  sentiments?: string[]
): SQL {
  const c = (countryName || '').trim();
  const isGlobal = !c || c.toLowerCase() === 'global';
  const unrestricted = displayLabels === null;

  // vw_portfolio_stocks_details exposes user_id, portfolio_id, action, country_name_display,
  // sector, sentiment_label, sentiment_score — no join to portfolio or portfolio_stocks needed.
  const assignmentClause =
    unrestricted
      ? sql``
      : (displayLabels || []).length === 0
      ? sql`AND FALSE`
      : sql`AND ${buildAssignedMarketDisplayClause('v', displayLabels || [])}`;

  const countryClause = !isGlobal
    ? sql`AND v.country_name_display = ${c}`
    : sql``;

  return sql`eligible_stocks AS (
    SELECT DISTINCT ON (v.stock_id) v.stock_id, v.canonical_ticker
    FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
    WHERE (v.user_id = ${userId} OR v.portfolio_id = ${SHARED_PORTFOLIO_ID})
      AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
      ${assignmentClause}
      ${countryClause}
      ${buildStocksGridSectorFilterSql(sectors, 'v')}
      ${buildStocksGridSentimentFilterSql(sentiments, 'v')}
    ORDER BY v.stock_id
  )`;
}

/**
 * Map raw assignment tokens → canonical country_name_display strings.
 * Matches internal `country_name` OR display so "CHINA" / "China" both resolve.
 */
export function resolveMarketTokensToDisplayLabels(
  tokens: string[],
  catalog: { name: string; display_name: string }[]
): string[] {
  const normKey = (s: string) => s.trim().toUpperCase();
  const displays = new Set<string>();
  for (const token of tokens) {
    const nt = normKey(token);
    const row = catalog.find(
      (r) => !!r.display_name && normKey(r.display_name) === nt
    );
    if (row?.display_name?.trim()) {
      displays.add(row.display_name.trim());
    }
  }
  return Array.from(displays);
}

/**
 * One row per distinct country_name_display — for populating market tabs.
 * Restricted users get one tab per assigned token resolved against the catalog.
 */
export function pickActiveMarketTabsFromCatalog(
  catalog: { name: string; display_name: string }[],
  allowedMarkets: string[] | null
): { name: string; display_name: string }[] {
  const normKey = (s: string) => s.trim().toUpperCase();

  if (allowedMarkets === null) {
    const byDisplayNorm = new Map<string, { name: string; display_name: string }>();
    for (const row of catalog) {
      const disp = row.display_name || row.name;
      const dn = normKey(disp);
      if (!disp || dn === '') continue;
      if (!byDisplayNorm.has(dn)) {
        byDisplayNorm.set(dn, { name: row.name, display_name: disp });
      }
    }
    return Array.from(byDisplayNorm.values()).sort((a, b) =>
      (a.display_name || '').localeCompare(b.display_name || '')
    );
  }

  const picked: { name: string; display_name: string }[] = [];
  const seenDisplayNorm = new Set<string>();
  for (const token of allowedMarkets) {
    const nt = normKey(token);
    const row = catalog.find(
      (r) => !!r.display_name && normKey(r.display_name) === nt
    );
    if (!row) continue;
    const disp = row.display_name || row.name;
    const dNorm = normKey(disp);
    if (!disp || seenDisplayNorm.has(dNorm)) continue;
    seenDisplayNorm.add(dNorm);
    picked.push({ name: row.name, display_name: disp });
  }
  return picked.sort((a, b) =>
    (a.display_name || '').localeCompare(b.display_name || '')
  );
}

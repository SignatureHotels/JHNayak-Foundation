/**
 * Pure SQL builder utilities shared across portfolio sub-services.
 * All functions are side-effect-free — no DB access, no injection required.
 */

import { Logger } from '@nestjs/common';
import { sql, type SQL } from 'drizzle-orm';
import {
  SCHEMA_NAMES,
  TABLE_NAMES,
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
      `[portfolio-debug] ${operation}.${phase}.success durationMs=${Date.now() - startedAt
      } ${formattedContext}`
    );
    return result;
  } catch (error) {
    logger.error(
      `[portfolio-debug] ${operation}.${phase}.error durationMs=${Date.now() - startedAt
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
/** Grid columns from vw_stocks_details — explicit list avoids SELECT * in LATERAL. */
const STOCKS_GRID_DETAILS_COLUMNS = [
  'stock_id',
  'ticker',
  'company_name',
  'sector',
  'country_name',
  'country_name_display',
  'canonical_ticker',
  'local_currency',
  'last_price_local_curr',
  'last_price_usd',
  'day_price_change_local_curr',
  'day_price_change_pct',
  'volume_30d',
  'sentiment_score',
  'sentiment_label',
  'sentiment_reasons',
  'flag_type',
  'price_date',
  'yfinance_closing_price',
  'yfinance_close_price_change_pct',
  'yfinance_close_price_change',
] as const;

function stocksGridColumnRef(alias: string, column: string): string {
  return alias ? `${alias}.${column}` : column;
}

function buildStocksDetailsLateralColumnList(): string {
  return STOCKS_GRID_DETAILS_COLUMNS.map((c) => `sd_inner.${c}`).join(', ');
}

/**
 * Latest stock row per holding — pick vw_stocks_details row with max price_date.
 * Only projects grid columns (not SELECT *). Alias: `sd`.
 */
export function buildStocksGridEnrichmentJoinsSql(): SQL {
  const stocksDetails =
    VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS;

  return sql`
    JOIN LATERAL (
      SELECT ${sql.raw(buildStocksDetailsLateralColumnList())}
      FROM ${sql.raw(stocksDetails)} sd_inner
      WHERE sd_inner.stock_id = ps.stock_id
      ORDER BY sd_inner.price_date DESC NULLS LAST
      LIMIT 1
    ) sd ON true
  `;
}

/**
 * Single-stock lookup: latest `vw_stocks_details` row by `stock_id` (full row).
 * Use after resolving `stock_id` on `ingest_db.stocks`. Lateral alias: `sd`.
 */
export function buildLatestStocksDetailsLateralJoinSql(
  stockIdColumn: string
): SQL {
  const stocksDetails =
    VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS;

  return sql`
    JOIN LATERAL (
      SELECT sd_inner.*
      FROM ${sql.raw(stocksDetails)} sd_inner
      WHERE sd_inner.stock_id = ${sql.raw(stockIdColumn)}
      ORDER BY sd_inner.price_date DESC NULLS LAST
      LIMIT 1
    ) sd ON true
  `;
}

/**
 * Portfolio mode: indexed base table + portfolio owner (user_id).
 * Aliases: `ps` (holdings), `pf` (portfolio).
 */
export function buildPortfolioGridHoldingsFromSql(): SQL {
  const portfolioStocks = TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS;
  const portfolio = TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO;
  return sql`
    FROM ${sql.raw(portfolioStocks)} ps
    JOIN ${sql.raw(portfolio)} pf ON pf.portfolio_id = ps.portfolio_id
  `;
}

/**
 * Market mode: one row per stock_id before LATERAL (avoids duplicate enrichments).
 * Aliases in outer query: `ps` (holdings), `pf` unused — user_id on `ps`.
 */
export function buildMarketUserHoldingsCteSql(userId: number): SQL {
  const portfolioStocks = TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS;
  const portfolio = VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO;
  return sql`holdings AS (
    SELECT DISTINCT ON (ps.stock_id)
      p.portfolio_id,
      p.user_id,
      ps.stock_id,
      ps.quantity,
      ps.action,
      ps.priority,
      ps.last_updated
    FROM ${sql.raw(portfolio)} p
    JOIN ${sql.raw(portfolioStocks)} ps ON ps.portfolio_id = p.portfolio_id
    WHERE (p.user_id = ${userId} OR ps.portfolio_id = ${SHARED_PORTFOLIO_ID})
      AND LOWER(ps.action) IS DISTINCT FROM 'delete'
    ORDER BY ps.stock_id, ps.last_updated DESC NULLS LAST
  )`;
}

/** Grid row projections — must match `PortfolioStocksDetails` fields used by the UI. */
export function buildStocksGridSelectSql(options: {
  portfolioIdColumn: string;
  userIdSelect: SQL;
  catalogIdSelect: SQL;
}): SQL {
  const pid = options.portfolioIdColumn;
  return sql`
    ${sql.raw(pid)} AS portfolio_id,
    sd.stock_id,
    sd.ticker,
    sd.company_name,
    sd.sector,
    sd.country_name,
    sd.country_name_display,
    sd.canonical_ticker,
    sd.local_currency,
    sd.last_price_local_curr,
    sd.last_price_usd,
    sd.day_price_change_local_curr,
    sd.day_price_change_pct,
    sd.volume_30d,
    sd.sentiment_score,
    sd.sentiment_label,
    sd.sentiment_reasons,
    sd.flag_type,
    sd.price_date,
    sd.yfinance_closing_price,
    sd.yfinance_close_price_change_pct,
    sd.yfinance_close_price_change,
    ps.quantity,
    ps.action,
    ps.priority,
    ps.last_updated,
    (ps.quantity * sd.last_price_local_curr) AS value_local_curr,
    (ps.quantity * sd.last_price_usd) AS value_usd,
    ${options.userIdSelect},
    ${options.catalogIdSelect}
  `;
}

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
  sortOrder?: string,
  alias = ''
): SQL {
  const direction =
    (sortOrder || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const c = (column: string) => stocksGridColumnRef(alias, column);
  const sortMap: Record<string, string> = {
    canonical_ticker: `COALESCE(${c('canonical_ticker')}, ${c('ticker')})`,
    country_name_display: c('country_name_display'),
    company_name: c('company_name'),
    quantity: c('quantity'),
    last_price_usd: c('last_price_usd'),
    value_usd: c('value_usd'),
    position_value_local: `COALESCE(${c('value_local_curr')}, ${c('value_usd')})`,
    day_price_change_pct: `CASE WHEN ${c('yfinance_close_price_change_pct')} IS NOT NULL THEN ${c('yfinance_close_price_change_pct')} ELSE ${c('day_price_change_pct')} END`,
    volume_30d: c('volume_30d'),
    sentiment_score: c('sentiment_score'),
    flag_type: c('flag_type'),
    priority: `COALESCE(${c('priority')}, 0)`,
  };
  const sortExpr = sortBy ? sortMap[sortBy] : undefined;

  if (!sortExpr) {
    return sql`${sql.raw(
      `COALESCE(${c('priority')}, 0) DESC, ${c('last_updated')} DESC NULLS LAST, ${c('stock_id')} DESC`
    )}`;
  }
  return sql`${sql.raw(
    `${sortExpr} ${direction} NULLS LAST, ${c('last_updated')} DESC NULLS LAST, ${c('stock_id')} DESC`
  )}`;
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

export function buildPortfolioStocksScopedCte(portfolioId: number): SQL {
  return sql`portfolio_stocks_scoped AS (
    SELECT DISTINCT ps.stock_id
    FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS)} ps
    WHERE ps.portfolio_id = ${portfolioId}
      AND LOWER(ps.action) IS DISTINCT FROM 'delete'
  )`;
}

/**
 * Holdings CTE only supplies stock_id for the join; symbol fields come from the alert view.
 */
export function buildPortfolioAlertsSelectSql(options: {
  portfolioIdExpr: SQL;
  userIdExpr: SQL;
  marketNameExpr: SQL;
}): SQL {
  return sql`
    ${options.portfolioIdExpr} AS portfolio_id,
    v.alert_id,
    v.stock_id,
    COALESCE(v.stock_symbol, '')::text AS stock_symbol,
    COALESCE(v.alert_type, '')::text AS alert_type,
    COALESCE(v.description, '')::text AS description,
    COALESCE(v.source, '')::text AS source,
    COALESCE(v.alert_date, v.created_at)::text AS alert_date,
    COALESCE(v.severity, '')::text AS severity,
    COALESCE(v.url, '')::text AS url,
    COALESCE(v.status, '')::text AS status,
    COALESCE(v.created_at, v.alert_date)::text AS created_at,
    ${options.userIdExpr} AS user_id,
    ${options.marketNameExpr} AS market_name,
    NULL::text AS canonical_ticker
  `;
}

export function buildPortfolioAlertsJoinSql(
  holdingsCteName: string,
  holdingsAlias: string
): SQL {
  return sql`
    FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_MARKET_ALERTS)} v
    JOIN ${sql.raw(holdingsCteName)} ${sql.raw(holdingsAlias)}
      ON ${sql.raw(holdingsAlias)}.stock_id = v.stock_id
  `;
}

export function buildPortfolioAlertsTypeFilterSql(): SQL {
  return sql`UPPER(TRIM(COALESCE(v.alert_type, ''))) NOT IN ('NEWS', 'COMPANY_ANNOUNCEMENT')`;
}

export function buildPortfolioAlertsOrderLimitSql(
  fetchLimit: number,
  offset: number
): SQL {
  return sql`
    ORDER BY COALESCE(v.alert_date, v.created_at) DESC, v.alert_id DESC
    LIMIT ${fetchLimit} OFFSET ${offset}
  `;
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

  const assignmentClause =
    unrestricted
      ? sql``
      : (displayLabels || []).length === 0
        ? sql`AND FALSE`
        : sql`AND ${buildAssignedMarketDisplayClause('s', displayLabels || [])}`;

  const countryClause = !isGlobal
    ? sql`AND s.country_name_display = ${c}`
    : sql``;

  const sectorClause = buildStocksGridSectorFilterSql(sectors, 's');

  const sentimentJoin = sentiments && sentiments.length > 0
    ? sql`JOIN semantic_db.vw_stocks_sentiment_latest sent ON sent.stock_id = ps.stock_id`
    : sql``;
  const sentimentClause = sentiments && sentiments.length > 0
    ? buildStocksGridSentimentFilterSql(sentiments, 'sent')
    : sql``;

  return sql`eligible_stocks AS (
    SELECT DISTINCT ON (ps.stock_id) ps.stock_id
    FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)} p
    JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps ON ps.portfolio_id = p.portfolio_id
    JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s ON s.stock_id = ps.stock_id
    ${sentimentJoin}
    WHERE (p.user_id = ${userId} OR p.portfolio_id = ${SHARED_PORTFOLIO_ID})
      AND LOWER(ps.action) IS DISTINCT FROM 'delete'
      ${assignmentClause}
      ${countryClause}
      ${sectorClause}
      ${sentimentClause}
    ORDER BY ps.stock_id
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

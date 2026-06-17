/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * MarketStocksService — market-mode (user view) stocks grid queries.
 * Covers: getActiveMarkets, getUserStocksDetails, getUserPortfolioStocksDetails,
 * getMarketSummary, getMarketAiAnalysis, sector allocation, earnings,
 * benchmark trend, alerts (market-mode), and getGlobalWatchlist.
 */
import {
  BadRequestException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { QueryEngine } from '../../../common/query-engine';
import {
  SCHEMA_NAMES,
  VIEW_NAMES,
  TABLE_NAMES,
} from '../../../common/database/constants';
import {
  PortfolioStocksDetails,
  PortfolioSectorWiseStocksAllocation,
  PortfolioStocksMarketAlerts,
  PortfolioStocksUpcomingEarnings,
  PortfolioBenchmarkDrawdownValueTrend,
  MarketSummary,
  MarketAiAnalysis,
  PaginatedResponse,
} from '@ef-workspace/shared-utility';
import { applyYfinancePriceDataConfigToRows } from '../../../common/yfinance-price-data.config';
import { PortfolioHelperService } from './portfolio-helper.service';
import {
  buildAssignedMarketDisplayClause,
  buildStocksGridOrderBySql,
  buildStocksGridSectorFilterSql,
  buildStocksGridSentimentFilterSql,
  buildVwStocksDetailsMarketFilter,
  buildUserPortfolioEligibleStocksCte,
  pickActiveMarketTabsFromCatalog,
  SHARED_PORTFOLIO_ID,
  withPortfolioTiming,
} from './portfolio-query-helpers';

@Injectable()
export class MarketStocksService {
  private readonly logger = new Logger(MarketStocksService.name);

  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly helper: PortfolioHelperService
  ) { }

  // ---------------------------------------------------------------------------
  // Active market tabs
  // ---------------------------------------------------------------------------

  async getActiveMarkets(userId: number): Promise<any[]> {
    const catalogResult = await this.queryEngine.executeSql<{
      country_name: string;
      country_name_display: string;
    }>`
      SELECT DISTINCT v.country_name, v.country_name_display
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} v
      WHERE v.country_name IS NOT NULL
        AND TRIM(COALESCE(v.country_name_display, '')) != ''
      ORDER BY v.country_name_display ASC
    `;

    const catalog = catalogResult.rows.map((r) => ({
      name: r.country_name,
      display_name: (r.country_name_display || r.country_name).trim(),
    }));

    const allowedMarkets = await this.helper.getAllowedMarkets(userId);
    const normKey = (s: string) => s.trim().toUpperCase();
    const rows = pickActiveMarketTabsFromCatalog(catalog, allowedMarkets);

    const hasGlobalTab = rows.some(
      (m) =>
        normKey(m.display_name) === 'GLOBAL' || normKey(m.name) === 'GLOBAL'
    );
    if (!hasGlobalTab) {
      rows.unshift({ name: 'Global', display_name: 'Global' });
    }

    const seenDisplay = new Set<string>();
    const data: { name: string; display_name: string }[] = [];
    for (const m of rows) {
      if (seenDisplay.has(m.display_name)) continue;
      seenDisplay.add(m.display_name);
      data.push(m);
    }
    return data;
  }

  // ---------------------------------------------------------------------------
  // Market stocks — reads vw_stocks_details directly.
  // quantity / action / priority are universal (not per-user) so the view
  // already carries the correct values; no portfolio_stocks join needed.
  // ---------------------------------------------------------------------------

  async getUserStocksDetails(
    userId: number,
    country?: string,
    limit = 500,
    offset = 0,
    actionFilter?: string,
    includeSentimentReasons = false,
    sortBy?: string,
    sortOrder?: string,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<any> {
    const displayLabels = await this.helper.resolveAssignmentDisplayLabels(userId);

    const numLimit = Number(limit);
    const numOffset = Number(offset);

    const marketFilter = buildVwStocksDetailsMarketFilter(country, displayLabels);

    // NOTE: use alias 'v' — there is no 'ph' alias in this query.
    const watchlistFilter = actionFilter
      ? sql`AND LOWER(COALESCE(v.action, '')) = ${actionFilter.toLowerCase()}`
      : sql``;

    const sectorFilter = buildStocksGridSectorFilterSql(sectors);
    const sentimentFilter = buildStocksGridSentimentFilterSql(sentiments);

    const requestedLimit = Math.max(1, numLimit || 1);
    const fetchLimit = requestedLimit + 1;

    const result = await this.queryEngine
      .executeSql<PortfolioStocksDetails>`
      SELECT * FROM (
        SELECT DISTINCT ON (v.stock_id)
          0::int AS portfolio_id,
          v.*
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} v
        WHERE (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
          ${marketFilter}
          ${watchlistFilter}
        ORDER BY v.stock_id, v.price_date DESC NULLS LAST
      ) t
      WHERE 1=1
        ${sectorFilter}
        ${sentimentFilter}
      ORDER BY ${buildStocksGridOrderBySql(sortBy, sortOrder)}
      LIMIT ${fetchLimit} OFFSET ${numOffset}
    `;

    const hasNextPage = result.rows.length > requestedLimit;
    const pageRows = hasNextPage ? result.rows.slice(0, requestedLimit) : result.rows;

    const enrichedRows = includeSentimentReasons
      ? await this.helper.attachLatestSentimentReasons(pageRows)
      : pageRows;
    const configuredRows = applyYfinancePriceDataConfigToRows(enrichedRows);

    const total = hasNextPage
      ? numOffset + configuredRows.length + 1
      : numOffset + configuredRows.length;
    const page = Math.floor(numOffset / numLimit) + 1;

    return { data: configuredRows, total, page, limit: numLimit, hasNextPage };
  }

  // ---------------------------------------------------------------------------
  // Market stocks (portfolio-scoped market view)
  // quantity / action / priority are universal → same as getUserStocksDetails.
  // Kept as a separate method for API compatibility; delegates to the above.
  // ---------------------------------------------------------------------------

  async getUserPortfolioStocksDetails(
    userId: number,
    country?: string,
    limit = 500,
    offset = 0,
    actionFilter?: string,
    includeSentimentReasons = false,
    sortBy?: string,
    sortOrder?: string,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<any> {
    // quantity / action / priority are universal in this system — when updated
    // they apply to all users globally. vw_stocks_details already reflects the
    // latest values, so no portfolio_stocks + portfolio join is needed here.
    return this.getUserStocksDetails(
      userId,
      country,
      limit,
      offset,
      actionFilter,
      includeSentimentReasons,
      sortBy,
      sortOrder,
      sectors,
      sentiments
    );
  }

  /**
   * Global search overlay universe: stocks held by the current user's portfolios
   * plus the shared default portfolio, still constrained by assigned markets.
   */
  async getUserDefaultPortfolioStocksDetails(
    userId: number,
    country?: string,
    limit = 500,
    offset = 0,
    actionFilter?: string,
    includeSentimentReasons = false,
    sortBy?: string,
    sortOrder?: string,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<any> {
    const displayLabels = await this.helper.resolveAssignmentDisplayLabels(userId);
    const c = (country || '').trim();
    const isGlobal = !c || c.toLowerCase() === 'global';
    const assignmentFilter =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
          ? sql`AND FALSE`
          : sql`AND ${buildAssignedMarketDisplayClause('v', displayLabels)}`;
    const countryFilter = !isGlobal
      ? sql`AND v.country_name_display = ${c}`
      : sql``;
    const watchlistFilter = actionFilter
      ? sql`AND LOWER(COALESCE(v.action, '')) = ${actionFilter.toLowerCase()}`
      : sql``;
    const sectorFilter = buildStocksGridSectorFilterSql(sectors);
    const sentimentFilter = buildStocksGridSentimentFilterSql(sentiments);

    const numLimit = Number(limit);
    const numOffset = Number(offset);
    const requestedLimit = Math.max(1, numLimit || 1);
    const fetchLimit = requestedLimit + 1;

    const result = await this.queryEngine
      .executeSql<PortfolioStocksDetails>`
      SELECT * FROM (
        SELECT DISTINCT ON (v.stock_id)
          v.*
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
        WHERE (v.user_id = ${userId} OR v.portfolio_id = ${SHARED_PORTFOLIO_ID})
          AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
          ${assignmentFilter}
          ${countryFilter}
          ${watchlistFilter}
        ORDER BY v.stock_id, v.last_updated DESC NULLS LAST
      ) t
      WHERE 1=1
        ${sectorFilter}
        ${sentimentFilter}
      ORDER BY ${buildStocksGridOrderBySql(sortBy, sortOrder)}
      LIMIT ${fetchLimit} OFFSET ${numOffset}
    `;

    const hasNextPage = result.rows.length > requestedLimit;
    const pageRows = hasNextPage ? result.rows.slice(0, requestedLimit) : result.rows;
    const enrichedRows = includeSentimentReasons
      ? await this.helper.attachLatestSentimentReasons(pageRows)
      : pageRows;
    const configuredRows = applyYfinancePriceDataConfigToRows(enrichedRows);
    const total = hasNextPage
      ? numOffset + configuredRows.length + 1
      : numOffset + configuredRows.length;
    const page = Math.floor(numOffset / requestedLimit) + 1;

    return {
      data: configuredRows,
      total,
      page,
      limit: requestedLimit,
      hasNextPage,
    };
  }

  // ---------------------------------------------------------------------------
  // Market summary & AI analysis
  // ---------------------------------------------------------------------------

  async getMarketSummary(
    countryName: string,
    userId?: number
  ): Promise<MarketSummary[]> {
    const cn = (countryName || '').trim();
    if (!cn) throw new BadRequestException('Country name is required');

    const numUserId = userId != null ? Number(userId) : NaN;
    if (!Number.isFinite(numUserId)) return [];

    const isGlobal = cn.toLowerCase() === 'global';
    const displayLabel = isGlobal ? 'Global' : cn;
    const debugContext = { userId: numUserId, country: countryName, isGlobal };

    const marketKeyWhere = isGlobal
      ? sql`upper(trim(m.market)) = 'GLOBAL'`
      : sql`upper(trim(m.market)) = upper(trim(${cn}))`;

    const marketQueryResults = await withPortfolioTiming(
      this.logger,
      'getMarketSummary',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<MarketSummary>`
      SELECT
        CASE WHEN upper(trim(m.market)) = 'GLOBAL' THEN 'Global' ELSE m.market END AS country_name,
        CASE WHEN upper(trim(m.market)) = 'GLOBAL' THEN 'Global' ELSE m.market END AS market_display,
        COALESCE(m.total_value_local_curr, 0) AS total_value_local_curr,
        COALESCE(m.total_value_usd, 0) AS total_value_usd,
        COALESCE(m.daily_profit_loss_local_curr, 0) AS daily_profit_loss_local_curr,
        COALESCE(m.daily_profit_loss_usd, 0) AS daily_profit_loss_usd,
        COALESCE(m.total_return_pct, 0) AS total_return_pct,
        COALESCE(m.sentiment_index, 0) AS sentiment_index,
        COALESCE(m.holdings, 0)::int AS holdings,
        COALESCE(m.sector_count, 0)::int AS sector_count
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_MARKETWISE_SUMMARY)} m
      WHERE m.user_id = ${numUserId}
        AND ${marketKeyWhere}
      LIMIT 1
    `
    );

    const mRow = marketQueryResults.rows[0];
    if (!mRow) {
      return [
        {
          country_name: isGlobal ? 'Global' : cn,
          market_display: displayLabel,
          total_value_local_curr: 0,
          total_value_usd: 0,
          daily_profit_loss_local_curr: 0,
          daily_profit_loss_usd: 0,
          total_return_pct: 0,
          sentiment_index: 0,
          holdings: 0,
          sector_count: 0,
        } as MarketSummary,
      ];
    }
    return [mRow];
  }

  async getMarketAiAnalysis(
    marketName: string,
    userId?: number
  ): Promise<MarketAiAnalysis[]> {
    if (userId == null || userId <= 0) {
      throw new BadRequestException(
        'Market analysis requires an authenticated user'
      );
    }

    const roleRow = await this.queryEngine.executeSql<{ role: string }>`
      SELECT role FROM ingest_db.users WHERE user_id = ${userId}
    `;
    const userRole = roleRow.rows.length > 0 ? roleRow.rows[0].role : '';
    const isAdmin = userRole.trim().toLowerCase() === 'admin';

    await this.helper.assertUserCanAccessMarketAiAnalysis(
      userId,
      marketName,
      userRole
    );

    const rawName = (marketName || '').trim();
    const isGlobalRequest = rawName.toLowerCase() === 'global';
    const view = sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_MARKET_AI_ANALYSIS);

    if (isGlobalRequest && isAdmin) {
      const result = await this.queryEngine.executeSql<MarketAiAnalysis>`
        SELECT DISTINCT ON (market_name, analysis_category)
          user_id, market_id, market_name, analysis_category, analysis_text, created_at
        FROM ${view}
        WHERE COALESCE(TRIM(market_name), '') <> ''
        ORDER BY market_name ASC, analysis_category ASC, created_at DESC
      `;
      return result.rows;
    }

    const targetMarket = isGlobalRequest ? 'GLOBAL' : rawName;
    const result = await this.queryEngine.executeSql<MarketAiAnalysis>`
      SELECT DISTINCT ON (market_name, analysis_category)
        user_id, market_id, market_name, analysis_category, analysis_text, created_at
      FROM ${view}
      WHERE market_name ILIKE ${targetMarket}
      ORDER BY market_name ASC, analysis_category ASC, created_at DESC
    `;
    return result.rows;
  }

  // ---------------------------------------------------------------------------
  // Market-scoped sector allocation
  // ---------------------------------------------------------------------------

  async getSectorWiseUserStocksAllocation(
    userId: number,
    countryName?: string
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    const displayLabels = await this.helper.resolveAssignmentDisplayLabels(userId);
    const c = (countryName || '').trim();
    const isGlobal = !c || c.toLowerCase() === 'global';
    const assignmentFilter =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
          ? sql`AND FALSE`
          : sql`AND ${buildAssignedMarketDisplayClause('v', displayLabels)}`;
    const countryFilter = !isGlobal
      ? sql`AND v.country_name_display = ${c}`
      : sql``;

    const results = await this.queryEngine
      .executeSql<PortfolioSectorWiseStocksAllocation>`
      WITH user_portfolios AS (
        SELECT DISTINCT v.portfolio_id
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
        WHERE (v.user_id = ${userId} OR v.portfolio_id = ${SHARED_PORTFOLIO_ID})
          AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
          ${assignmentFilter}
          ${countryFilter}
      ),
      sector_vals AS (
        SELECT
          v.sector,
          SUM(v.allocation_value_local_curr) AS value_local_curr,
          SUM(v.allocation_value_usd) AS value_usd
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_SECTORWISE_PORTFOLIO_STOCKS_ALLOCATION)} v
        JOIN user_portfolios up ON v.portfolio_id = up.portfolio_id
        GROUP BY v.sector
      ),
      total AS (
        SELECT SUM(value_local_curr) AS total_val FROM sector_vals
      )
      SELECT
        sv.sector,
        sv.value_local_curr AS allocation_value_local_curr,
        sv.value_local_curr AS allocation_value_usd,
        CASE WHEN (SELECT total_val FROM total) > 0
          THEN (sv.value_local_curr / (SELECT total_val FROM total)) * 100
          ELSE 0
        END AS allocation_pct
      FROM sector_vals sv
      ORDER BY allocation_pct DESC
    `;
    return results.rows;
  }


  // ---------------------------------------------------------------------------
  // Market-scoped earnings
  // ---------------------------------------------------------------------------

  async getUserPortfolioUpcomingEarnings(
    userId: number,
    countryName?: string,
    limit = 100,
    offset = 0,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    const debugContext = { userId, country: countryName || 'Global', limit, offset, sectors, sentiments };
    const displayLabels = await withPortfolioTiming(
      this.logger,
      'getUserPortfolioUpcomingEarnings',
      'resolveAssignments',
      debugContext,
      () => this.helper.resolveAssignmentDisplayLabels(userId)
    );

    const eligibleStocksCte = buildUserPortfolioEligibleStocksCte(
      userId, countryName, displayLabels, sectors, sentiments
    );

    const results = await withPortfolioTiming(
      this.logger,
      'getUserPortfolioUpcomingEarnings',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<PortfolioStocksUpcomingEarnings>`
      WITH eligible_stocks AS (
        SELECT DISTINCT ps.stock_id
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)} p ON ps.portfolio_id = p.portfolio_id
        WHERE (p.user_id = ${userId} OR ps.portfolio_id = ${SHARED_PORTFOLIO_ID})
          AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
      )
      SELECT
        v.*,
        s.canonical_ticker
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_UPCOMING_EARNINGS)} v
      JOIN eligible_stocks e ON e.stock_id = v.stock_id
      JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s ON v.stock_id = s.stock_id
      WHERE v.earnings_date >= CURRENT_DATE
      ORDER BY v.earnings_date ASC, v.stock_id
      LIMIT ${limit} OFFSET ${offset}
    `
    );
    return results.rows;
  }

  // ---------------------------------------------------------------------------
  // Market-scoped benchmark trend
  // ---------------------------------------------------------------------------

  async getUserPortfolioBenchmarkDrawdownValueTrend(
    userId: number,
    countryName?: string,
    days = 90
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    const debugContext = { userId, country: countryName || 'Global', days };
    const displayLabels = await withPortfolioTiming(
      this.logger,
      'getUserPortfolioBenchmarkDrawdownValueTrend',
      'resolveAssignments',
      debugContext,
      () => this.helper.resolveAssignmentDisplayLabels(userId)
    );
    const c = (countryName || '').trim();
    const isGlobal = !c || c.toLowerCase() === 'global';
    const assignmentFilter =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
          ? sql`AND FALSE`
          : sql`AND ${buildAssignedMarketDisplayClause('v', displayLabels)}`;
    const countryFilter = !isGlobal
      ? sql`AND v.country_name_display = ${c}`
      : sql``;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffDateStr = cutoffDate.toISOString().split('T')[0];

    const results = await withPortfolioTiming(
      this.logger,
      'getUserPortfolioBenchmarkDrawdownValueTrend',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<PortfolioBenchmarkDrawdownValueTrend>`
      WITH user_portfolios AS (
        SELECT DISTINCT v.portfolio_id
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
        WHERE (v.user_id = ${userId} OR v.portfolio_id = ${SHARED_PORTFOLIO_ID})
          AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
          ${assignmentFilter}
          ${countryFilter}
      ),
      daily_totals AS (
        SELECT 
          v.valuation_date,
          SUM(v.portfolio_value_local_curr) AS total_portfolio_value_local_curr,
          SUM(v.drawdown_value_local_curr) AS total_drawdown_value_local_curr
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_BENCHMARK_DRAWDOWN_VALUE_TREND)} v
        JOIN user_portfolios up ON v.portfolio_id = up.portfolio_id
        WHERE v.valuation_date >= ${cutoffDateStr}
        GROUP BY v.valuation_date
      )
      SELECT
        v.valuation_date,
        dt.total_portfolio_value_local_curr AS portfolio_value_usd,
        dt.total_portfolio_value_local_curr AS portfolio_value_local_curr,
        v.benchmark_name,
        AVG(v.benchmark_value_local_curr) AS benchmark_value_usd,
        AVG(v.benchmark_value_local_curr) AS benchmark_value_local_curr,
        dt.total_drawdown_value_local_curr AS drawdown_value_usd,
        dt.total_drawdown_value_local_curr AS drawdown_value_local_curr
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_BENCHMARK_DRAWDOWN_VALUE_TREND)} v
      JOIN user_portfolios up ON v.portfolio_id = up.portfolio_id
      JOIN daily_totals dt ON v.valuation_date = dt.valuation_date
      WHERE v.valuation_date >= ${cutoffDateStr}
      GROUP BY 
        v.valuation_date, 
        dt.total_portfolio_value_local_curr, 
        dt.total_drawdown_value_local_curr, 
        v.benchmark_name
      ORDER BY v.valuation_date ASC
    `
    );
    return results.rows;
  }

  // ---------------------------------------------------------------------------
  // Market-scoped alerts
  // ---------------------------------------------------------------------------

  async getUserPortfolioAlerts(
    userId: number,
    countryName?: string,
    limit = 250,
    offset = 0,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    const debugContext = { userId, country: countryName || 'Global', limit, offset, sectors, sentiments };
    const displayLabels = await withPortfolioTiming(
      this.logger,
      'getUserPortfolioAlerts',
      'resolveAssignments',
      debugContext,
      () => this.helper.resolveAssignmentDisplayLabels(userId)
    );

    const eligibleStocksCte = buildUserPortfolioEligibleStocksCte(
      userId, countryName, displayLabels, sectors, sentiments
    );

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;

    const rows = await withPortfolioTiming(
      this.logger,
      'getUserPortfolioAlerts',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<PortfolioStocksMarketAlerts>`
        WITH ${eligibleStocksCte}
        SELECT DISTINCT ON (v.alert_date, v.stock_id, v.alert_type)
          v.*,
          s.canonical_ticker
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_MARKET_ALERTS)} v
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s ON v.stock_id = s.stock_id
        WHERE 1=1
          AND UPPER(TRIM(COALESCE(v.alert_type, ''))) NOT IN ('NEWS', 'COMPANY_ANNOUNCEMENT')
          AND v.stock_id IN (SELECT stock_id FROM eligible_stocks)
        ORDER BY v.alert_date DESC, v.stock_id, v.alert_type, v.created_at DESC
        LIMIT ${fetchLimit} OFFSET ${offset}
      `
    );

    const hasNextPage = rows.rows.length > requestedLimit;
    const pageRows = hasNextPage ? rows.rows.slice(0, requestedLimit) : rows.rows;
    const numLimit = requestedLimit;
    const numOffset = Number(offset);
    const page = Math.floor(numOffset / numLimit) + 1;
    const total = hasNextPage ? numOffset + pageRows.length + 1 : numOffset + pageRows.length;

    return { data: pageRows, total, page, limit: numLimit, hasNextPage };
  }

  // ---------------------------------------------------------------------------
  // Global watchlist
  // ---------------------------------------------------------------------------

  async getGlobalWatchlist(
    userId: number,
    country?: string
  ): Promise<PortfolioStocksDetails[]> {
    const [displayLabels, portfolioIdsResult] = await Promise.all([
      this.helper.resolveAssignmentDisplayLabels(userId),
      this.queryEngine.executeSql<{ portfolio_id: number }>`
        SELECT portfolio_id
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO)}
        WHERE user_id = ${userId} OR portfolio_id = 4
      `,
    ]);

    const portfolioIds = portfolioIdsResult.rows
      .map((row) => Number(row.portfolio_id))
      .filter((id) => Number.isFinite(id));

    if (portfolioIds.length === 0) return [];

    const marketFilter =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
          ? sql`AND FALSE`
          : sql`AND ${buildAssignedMarketDisplayClause('v', displayLabels)}`;

    const whereClause =
      country && country !== 'Global'
        ? sql`AND v.country_name_display = ${country}`
        : sql``;

    const globalWatchlist = await this.queryEngine
      .executeSql<PortfolioStocksDetails>`
      WITH portfolio_holdings AS (
        -- vw_portfolio_stocks_details already has is_peer=false baked in
        SELECT
          v.stock_id,
          MAX(v.quantity) as quantity,
          MAX(v.priority) as priority,
          MAX(v.portfolio_id) as portfolio_id,
          CASE
            WHEN BOOL_OR(LOWER(COALESCE(v.action, '')) = 'active') THEN 'Active'
            WHEN BOOL_OR(LOWER(COALESCE(v.action, '')) = 'inactive') THEN 'Inactive'
            ELSE MAX(v.action)
          END as action
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
        WHERE v.portfolio_id IN (${sql.join(
        portfolioIds.map((id) => sql`${id}`),
        sql`, `
      )})
          AND (v.action IS NULL OR LOWER(v.action) != 'delete')
        GROUP BY v.stock_id
      )
      SELECT * FROM (
        SELECT DISTINCT ON (v.stock_id)
          ph.portfolio_id, v.stock_id, v.ticker, v.canonical_ticker, v.company_name,
          v.sector, v.country_name, v.country_name_display, ph.action, ph.quantity,
          v.local_currency, v.last_price_local_curr, v.last_price_usd,
          v.off_market_price_local_curr, v.off_market_price_usd,
          v.value_local_curr, v.value_usd,
          v.day_price_change_local_curr, v.day_price_change_usd, v.day_price_change_pct,
          v.yfinance_closing_price, v.yfinance_close_price_change_pct, v.yfinance_close_price_change,
          v.volume, v.volume_30d, v.off_market_volume, v.off_market_volume_30d,
          v.sentiment_score, v.sentiment_label, v.flag_type, v.flag_description,
          v.price_date, ph.priority
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} v
        JOIN portfolio_holdings ph ON v.stock_id = ph.stock_id
        WHERE (ph.action IS NULL OR LOWER(ph.action) != 'delete')
          ${marketFilter}
          ${whereClause}
        ORDER BY v.stock_id, v.price_date DESC
      ) t
      ORDER BY COALESCE(t.priority, 0) DESC, t.stock_id DESC
    `;

    const result = await this.helper.attachLatestSentimentReasons(globalWatchlist.rows);
    return applyYfinancePriceDataConfigToRows(result);
  }
}

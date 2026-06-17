/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * PortfolioStocksService — portfolio-mode stocks grid queries.
 * Covers: getPortfolioStocksDetails, holdings identifiers, sector allocation,
 * alerts, earnings, benchmark trend, events, flags, and metrics.
 */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { QueryEngine } from '../../../common/query-engine';
import {
  SCHEMA_NAMES,
  VIEW_NAMES,
} from '../../../common/database/constants';
import {
  PortfolioStocksDetails,
  PortfolioSectorWiseStocksAllocation,
  PortfolioStocksMarketAlerts,
  PortfolioStocksUpcomingEarnings,
  PortfolioBenchmarkDrawdownValueTrend,
  PortfolioStocksEvents,
  StockMetricsDetails,
  IndustryAverageMetricValues,
  PortfolioStockFlag,
  PaginatedResponse,
} from '@ef-workspace/shared-utility';
import { applyYfinancePriceDataConfigToRows } from '../../../common/yfinance-price-data.config';
import { PortfolioHelperService } from './portfolio-helper.service';
import {
  SHARED_PORTFOLIO_ID,
  buildAssignedMarketDisplayClause,
  buildStocksGridOrderBySql,
  buildStocksGridSectorFilterSql,
  buildStocksGridSentimentFilterSql,
} from './portfolio-query-helpers';

@Injectable()
export class PortfolioStocksService {
  private readonly logger = new Logger(PortfolioStocksService.name);

  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly helper: PortfolioHelperService
  ) {}

  // ---------------------------------------------------------------------------
  // Holdings identifiers
  // ---------------------------------------------------------------------------

  async getPortfolioHoldingsIdentifiers(
    portfolioId: number,
    requestingUserId: number
  ): Promise<{ ticker: string; canonical_ticker: string | null }[]> {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');

    const ownerId = await this.helper.getPortfolioOwnerId(portfolioId);
    if (portfolioId !== SHARED_PORTFOLIO_ID && ownerId !== requestingUserId) {
      throw new ForbiddenException('You are not authorized to view this portfolio');
    }

    const result = await this.queryEngine.executeSql<{
      ticker: string;
      canonical_ticker: string | null;
    }>`
      SELECT DISTINCT v.ticker, v.canonical_ticker
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
      WHERE v.portfolio_id = ${portfolioId}
        AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
    `;
    return result.rows;
  }

  async getPortfolioSoftDeletedHoldingsIdentifiers(
    portfolioId: number,
    requestingUserId: number
  ): Promise<{ ticker: string; canonical_ticker: string | null }[]> {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');

    const ownerId = await this.helper.getPortfolioOwnerId(portfolioId);
    if (portfolioId !== SHARED_PORTFOLIO_ID && ownerId !== requestingUserId) {
      throw new ForbiddenException('You are not authorized to view this portfolio');
    }

    const result = await this.queryEngine.executeSql<{
      ticker: string;
      canonical_ticker: string | null;
    }>`
      SELECT DISTINCT v.ticker, v.canonical_ticker
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
      WHERE v.portfolio_id = ${portfolioId}
        AND LOWER(COALESCE(v.action, '')) = 'delete'
    `;
    return result.rows;
  }

  // ---------------------------------------------------------------------------
  // Portfolio stocks grid (main)
  // ---------------------------------------------------------------------------

  async getPortfolioStocksDetails(
    portfolioId: number,
    _userId?: number,
    limit = 500,
    offset = 0,
    actionFilter?: string,
    _includeSentimentReasons = true,
    sortBy?: string,
    sortOrder?: string,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<any> {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');

    // Portfolio 4 (Default shared) → filter stocks by the user's assigned market access.
    // User's own portfolios (id ≠ 4) → show ALL holdings, no market filter.
    const isSharedPortfolio = Number(portfolioId) === SHARED_PORTFOLIO_ID;
    let assignedMarketFilter = sql``;
    if (isSharedPortfolio) {
      const uid =
        _userId != null && Number.isFinite(Number(_userId))
          ? Number(_userId)
          : NaN;
      if (Number.isFinite(uid)) {
        const displayLabels = await this.helper.resolveAssignmentDisplayLabels(uid);
        assignedMarketFilter =
          displayLabels === null
            ? sql``
            : displayLabels.length === 0
            ? sql`AND FALSE`
            : sql`AND ${buildAssignedMarketDisplayClause('v', displayLabels)}`;
      }
    }

    const watchlistFilter = actionFilter
      ? sql`AND LOWER(COALESCE(v.action, '')) = ${actionFilter.toLowerCase()}`
      : sql``;

    const sectorFilter = buildStocksGridSectorFilterSql(sectors, 'v');
    const sentimentFilter = buildStocksGridSentimentFilterSql(sentiments, 'v');

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;
    const numLimit = Number(limit);
    const numOffset = Number(offset);

    const portfolioStocksDetails =
      await this.queryEngine.executeSql<PortfolioStocksDetails>`
      SELECT * FROM (
        SELECT v.*
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
        WHERE v.portfolio_id = ${portfolioId}
          AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
          ${watchlistFilter}
          ${assignedMarketFilter}
          ${sectorFilter}
          ${sentimentFilter}
      ) t
      ORDER BY ${buildStocksGridOrderBySql(sortBy, sortOrder)}
      LIMIT ${fetchLimit} OFFSET ${numOffset}
    `;

    const hasNextPage = portfolioStocksDetails.rows.length > requestedLimit;
    const pageRows = hasNextPage
      ? portfolioStocksDetails.rows.slice(0, requestedLimit)
      : portfolioStocksDetails.rows;

    const enrichedRows = pageRows;
    const configuredRows = applyYfinancePriceDataConfigToRows(enrichedRows);

    const page = Math.floor(numOffset / numLimit) + 1;
    const total = hasNextPage
      ? numOffset + configuredRows.length + 1
      : numOffset + configuredRows.length;

    return { data: configuredRows, total, page, limit: numLimit, hasNextPage };
  }

  // ---------------------------------------------------------------------------
  // Sector allocation
  // ---------------------------------------------------------------------------

  async getSectorWisePortfolioStocksAllocation(
    portfolioId: number,
    userId?: number
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');

    const numUserId = userId != null ? Number(userId) : NaN;
    const userScopeClause = Number.isFinite(numUserId)
      ? sql`AND user_id = ${numUserId}`
      : sql``;

    try {
      const result = await this.queryEngine
        .executeSql<PortfolioSectorWiseStocksAllocation>`
        SELECT *
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_SECTORWISE_PORTFOLIO_STOCKS_ALLOCATION
        )}
        WHERE portfolio_id = ${portfolioId}
        ${userScopeClause}
      `;
      return result.rows;
    } catch (error: unknown) {
      const errObj = error as { code?: string; message?: string };
      this.logger.error(
        `getSectorWisePortfolioStocksAllocation failed portfolioId=${portfolioId} pgCode=${
          errObj?.code ?? 'n/a'
        }: ${errObj?.message ?? String(error)}`
      );
      throw new InternalServerErrorException(
        'Failed to load sector allocation for this portfolio'
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Alerts
  // ---------------------------------------------------------------------------

  async getPortfolioAlerts(
    portfolioId: number,
    limit = 250,
    offset = 0,
    sectors?: string[],
    sentiments?: string[],
    userId?: number
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');

    // Portfolio 4 (Default shared) → filter by user's assigned market.
    const isSharedPortfolio = Number(portfolioId) === SHARED_PORTFOLIO_ID;
    let assignmentSql = sql``;
    if (isSharedPortfolio && userId != null && Number.isFinite(Number(userId))) {
      const displayLabels = await this.helper.resolveAssignmentDisplayLabels(Number(userId));
      assignmentSql =
        displayLabels === null
          ? sql``
          : displayLabels.length === 0
          ? sql`AND FALSE`
          : sql`AND ${buildAssignedMarketDisplayClause('v', displayLabels)}`;
    }

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;
    const sectorFilter = buildStocksGridSectorFilterSql(sectors, 'det');
    const sentimentFilter = buildStocksGridSentimentFilterSql(sentiments, 'det');

    // Use vw_portfolio_stocks_details to get active stock_ids — no ingest_db join needed.
    const rows = await this.queryEngine
      .executeSql<PortfolioStocksMarketAlerts>`
        WITH active_stocks AS (
          SELECT DISTINCT v.stock_id
          FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
          WHERE v.portfolio_id = ${portfolioId}
            AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
            ${assignmentSql}
        )
        SELECT
          ${portfolioId}::int AS portfolio_id,
          v.alert_id,
          v.stock_id,
          COALESCE(v.stock_symbol, det.ticker)::text AS stock_symbol,
          COALESCE(v.alert_type, '')::text AS alert_type,
          COALESCE(v.description, '')::text AS description,
          COALESCE(v.source, '')::text AS source,
          COALESCE(v.alert_date, v.created_at)::text AS alert_date,
          COALESCE(v.severity, '')::text AS severity,
          COALESCE(v.url, '')::text AS url,
          COALESCE(v.status, '')::text AS status,
          COALESCE(v.created_at, v.alert_date)::text AS created_at,
          0::int AS user_id,
          ''::text AS market_name,
          det.canonical_ticker
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_MARKET_ALERTS)} v
        JOIN active_stocks a ON a.stock_id = v.stock_id
        JOIN ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} det ON det.stock_id = v.stock_id
        WHERE UPPER(TRIM(COALESCE(v.alert_type, ''))) NOT IN ('NEWS', 'COMPANY_ANNOUNCEMENT')
          ${sectorFilter}
          ${sentimentFilter}
        ORDER BY COALESCE(v.alert_date, v.created_at) DESC, v.alert_id DESC
        LIMIT ${fetchLimit} OFFSET ${offset}
      `;

    const hasNextPage = rows.rows.length > requestedLimit;
    const pageRows = hasNextPage ? rows.rows.slice(0, requestedLimit) : rows.rows;
    const numLimit = requestedLimit;
    const numOffset = Number(offset);
    const page = Math.floor(numOffset / numLimit) + 1;
    const total = hasNextPage
      ? numOffset + pageRows.length + 1
      : numOffset + pageRows.length;

    return { data: pageRows, total, page, limit: numLimit, hasNextPage };
  }

  // ---------------------------------------------------------------------------
  // Upcoming earnings
  // ---------------------------------------------------------------------------

  async getPortfolioUpcomingEarnings(
    portfolioId: number,
    sectors?: string[],
    sentiments?: string[],
    userId?: number
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');

    // Portfolio 4 (Default shared) → filter by user's assigned market.
    const isSharedPortfolio = Number(portfolioId) === SHARED_PORTFOLIO_ID;
    let assignmentSql = sql``;
    if (isSharedPortfolio && userId != null && Number.isFinite(Number(userId))) {
      const displayLabels = await this.helper.resolveAssignmentDisplayLabels(Number(userId));
      assignmentSql =
        displayLabels === null
          ? sql``
          : displayLabels.length === 0
          ? sql`AND FALSE`
          : sql`AND ${buildAssignedMarketDisplayClause('v', displayLabels)}`;
    }

    const earningsView =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_UPCOMING_EARNINGS;

    const result = await this.queryEngine
      .executeSql<PortfolioStocksUpcomingEarnings>`
        WITH eligible AS (
          SELECT DISTINCT v.stock_id
          FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
          WHERE v.portfolio_id = ${portfolioId}
            AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
            ${assignmentSql}
            ${buildStocksGridSectorFilterSql(sectors, 'v')}
            ${buildStocksGridSentimentFilterSql(sentiments, 'v')}
        )
        SELECT e.*
        FROM ${sql.raw(earningsView)} e
        WHERE e.portfolio_id = ${portfolioId}
          AND e.earnings_date >= CURRENT_DATE
          AND e.stock_id IN (SELECT stock_id FROM eligible)
        ORDER BY e.earnings_date ASC
      `;
    return result.rows;
  }

  // ---------------------------------------------------------------------------
  // Benchmark / drawdown trend
  // ---------------------------------------------------------------------------

  async getPortfolioBenchmarkDrawdownValueTrend(
    portfolioId: number,
    days = 90,
    userId?: number
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');

    const isSharedPortfolio = Number(portfolioId) === SHARED_PORTFOLIO_ID;
    const numUserId = userId != null ? Number(userId) : NaN;
    const userScopeClause =
      !isSharedPortfolio && Number.isFinite(numUserId)
        ? sql`AND user_id = ${numUserId}`
        : sql``;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffDateStr = cutoffDate.toISOString().split('T')[0];

    try {
      const results = await this.queryEngine
        .executeSql<PortfolioBenchmarkDrawdownValueTrend>`
        SELECT *
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_BENCHMARK_DRAWDOWN_VALUE_TREND
        )}
        WHERE portfolio_id = ${portfolioId}
          ${userScopeClause}
          AND valuation_date >= ${cutoffDateStr}
        ORDER BY valuation_date ASC
      `;
      return results.rows;
    } catch (error: unknown) {
      const errObj = error as { code?: string; message?: string };
      this.logger.error(
        `getPortfolioBenchmarkDrawdownValueTrend failed portfolioId=${portfolioId} pgCode=${
          errObj?.code ?? 'n/a'
        }: ${errObj?.message ?? String(error)}`
      );
      throw new InternalServerErrorException(
        'Failed to load benchmark drawdown trend for this portfolio'
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Events, flags, metrics
  // ---------------------------------------------------------------------------

  async getPortfolioStocksEvents(
    portfolioId: number
  ): Promise<PortfolioStocksEvents[]> {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');

    const result = await this.queryEngine.executeSql<PortfolioStocksEvents>`
      SELECT *
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_EVENTS)}
      WHERE portfolio_id = ${portfolioId}
    `;
    return result.rows;
  }

  async getStocksMetricsDetails(stockId: number): Promise<StockMetricsDetails[]> {
    if (!stockId) throw new BadRequestException('Stock ID is required');

    const result = await this.queryEngine.executeSql<StockMetricsDetails>`
      SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_METRICS_DETAILS)}
      WHERE stock_id = ${stockId}
    `;
    return result.rows;
  }

  async getIndustryAverageMetricValues(
    sector: string
  ): Promise<IndustryAverageMetricValues[]> {
    if (!sector) throw new BadRequestException('Sector is required');

    const result =
      await this.queryEngine.executeSql<IndustryAverageMetricValues>`
      SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_INDUSTRY_AVERAGE_METRIC_VALUES)}
      WHERE sector = ${sector}
    `;
    return result.rows;
  }

  async getStockFlags(stockId: number): Promise<PortfolioStockFlag[]> {
    if (!stockId) throw new BadRequestException('Stock ID is required');

    const result = await this.queryEngine.executeSql<PortfolioStockFlag>`
      SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FLAGS)}
      WHERE stock_id = ${stockId}
    `;
    return result.rows;
  }
}

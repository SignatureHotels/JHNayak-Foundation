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
  TABLE_NAMES,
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
  buildPortfolioAlertsJoinSql,
  buildPortfolioAlertsOrderLimitSql,
  buildPortfolioAlertsSelectSql,
  buildPortfolioAlertsTypeFilterSql,
  buildPortfolioGridHoldingsFromSql,
  buildStocksGridEnrichmentJoinsSql,
  buildStocksGridOrderBySql,
  buildStocksGridSelectSql,
  buildStocksGridSectorFilterSql,
  buildStocksGridSentimentFilterSql,
} from './portfolio-query-helpers';
import { InsightsService } from '../../insights/insights.service';
import {
  isLiveDaySortRequested,
  sortPortfolioRowsByLiveDayChange,
} from './portfolio-live-day-sort.helpers';

@Injectable()
export class PortfolioStocksService {
  private readonly logger = new Logger(PortfolioStocksService.name);

  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly helper: PortfolioHelperService,
    private readonly insightsService: InsightsService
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
      throw new ForbiddenException(
        'You are not authorized to view this portfolio'
      );
    }

    const result = await this.queryEngine.executeSql<{
      ticker: string;
      canonical_ticker: string | null;
    }>`
      SELECT DISTINCT s.ticker, s.canonical_ticker
      FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS
      )} ps
      JOIN ${sql.raw(
        TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
      )} s ON s.stock_id = ps.stock_id
      WHERE ps.portfolio_id = ${portfolioId}
        AND LOWER(ps.action) IS DISTINCT FROM 'delete'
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

    const isSharedPortfolio = Number(portfolioId) === SHARED_PORTFOLIO_ID;

    let assignedMarketFilter = sql``;

    if (isSharedPortfolio) {
      const uid =
        _userId != null && Number.isFinite(Number(_userId))
          ? Number(_userId)
          : NaN;

      if (Number.isFinite(uid)) {
        const displayLabels = await this.helper.resolveAssignmentDisplayLabels(
          uid
        );

        // country_name_display lives on sd (vw_stocks_details)
        assignedMarketFilter =
          displayLabels === null
            ? sql``
            : displayLabels.length === 0
            ? sql`AND FALSE`
            : sql`AND ${buildAssignedMarketDisplayClause('sd', displayLabels)}`;
      }
    }

    // action lives on ps (vw_portfolio_stocks)
    const watchlistFilter = actionFilter
      ? sql`AND LOWER(COALESCE(ps.action, '')) = ${actionFilter.toLowerCase()}`
      : sql``;

    // sector / sentiment live on sd (vw_stocks_details)
    const sectorFilter = buildStocksGridSectorFilterSql(sectors, 'sd');
    const sentimentFilter = buildStocksGridSentimentFilterSql(sentiments, 'sd');

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;
    const numLimit = Number(limit);
    const numOffset = Number(offset);

    const tStart = Date.now();
    const useLiveDaySort = false; // Disabled live-day sorting on backend for performance. Sorted directly in DB.

    // Holdings (base table) + vw_stocks_details latest row per stock_id.
    const portfolioStocksDetails = await this.queryEngine
      .executeSql<PortfolioStocksDetails>`
        SELECT ${buildStocksGridSelectSql({
          portfolioIdColumn: 'ps.portfolio_id',
          userIdSelect: sql`pf.user_id`,
          catalogIdSelect: sql`NULL::text AS catalog_id`,
        })}
        ${buildPortfolioGridHoldingsFromSql()}
        ${buildStocksGridEnrichmentJoinsSql()}
        WHERE ps.portfolio_id = ${portfolioId}
          AND LOWER(ps.action) IS DISTINCT FROM 'delete'
          ${watchlistFilter}
          ${assignedMarketFilter}
          ${sectorFilter}
          ${sentimentFilter}
        ORDER BY ${buildStocksGridOrderBySql(sortBy, sortOrder)}
        LIMIT ${fetchLimit} OFFSET ${numOffset}
      `;

    this.logger.log(
      `[LATENCY] getPortfolioStocksDetails query took ${Date.now() - tStart}ms`
    );

    const hasNextPage = portfolioStocksDetails.rows.length > requestedLimit;

    const pageRows = hasNextPage
      ? portfolioStocksDetails.rows.slice(0, requestedLimit)
      : portfolioStocksDetails.rows;

    const configuredRows = applyYfinancePriceDataConfigToRows(pageRows);

    const page = Math.floor(numOffset / numLimit) + 1;

    const total = hasNextPage
      ? numOffset + configuredRows.length + 1
      : numOffset + configuredRows.length;

    return {
      data: configuredRows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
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
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
            .VW_SECTORWISE_PORTFOLIO_STOCKS_ALLOCATION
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
    if (
      isSharedPortfolio &&
      userId != null &&
      Number.isFinite(Number(userId))
    ) {
      const displayLabels = await this.helper.resolveAssignmentDisplayLabels(
        Number(userId)
      );
      assignmentSql =
        displayLabels === null
          ? sql``
          : displayLabels.length === 0
          ? sql`AND FALSE`
          : sql`AND ${buildAssignedMarketDisplayClause('s', displayLabels)}`;
    }

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;

    const sectorFilter = buildStocksGridSectorFilterSql(sectors, 's');
    const sentimentJoin =
      sentiments && sentiments.length > 0
        ? sql`JOIN ${sql.raw(
            VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_SENTIMENT_LATEST
          )} sent ON sent.stock_id = ps.stock_id`
        : sql``;
    const sentimentFilter =
      sentiments && sentiments.length > 0
        ? buildStocksGridSentimentFilterSql(sentiments, 'sent')
        : sql``;

    const tStart = Date.now();
    const rows = await this.queryEngine.executeSql<PortfolioStocksMarketAlerts>`
        WITH active_stocks AS (
          SELECT DISTINCT ps.stock_id
          FROM ${sql.raw(
            TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
          )} ps
          JOIN ${sql.raw(
            TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
          )} s ON s.stock_id = ps.stock_id
          ${sentimentJoin}
          WHERE ps.portfolio_id = ${portfolioId}
            AND LOWER(ps.action) IS DISTINCT FROM 'delete'
            ${assignmentSql}
            ${sectorFilter}
            ${sentimentFilter}
        )
        SELECT ${buildPortfolioAlertsSelectSql({
          portfolioIdExpr: sql`${portfolioId}::int`,
          userIdExpr: sql`0::int`,
          marketNameExpr: sql`''::text`,
        })}
        ${buildPortfolioAlertsJoinSql('active_stocks', 'a')}
        WHERE ${buildPortfolioAlertsTypeFilterSql()}
        ${buildPortfolioAlertsOrderLimitSql(fetchLimit, offset)}
      `;
    this.logger.log(
      `[LATENCY] getPortfolioAlerts query took ${Date.now() - tStart}ms`
    );

    const hasNextPage = rows.rows.length > requestedLimit;
    const pageRows = hasNextPage
      ? rows.rows.slice(0, requestedLimit)
      : rows.rows;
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

    const earningsView =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
        .VW_PORTFOLIO_STOCKS_UPCOMING_EARNINGS;

    // Simplified: query the view directly by portfolio_id — no CTE needed.
    // The old eligible CTE was joining vw_portfolio_stocks_details (heavy price-data scan)
    // causing 25s latency. The view already scopes rows by portfolio_id correctly.
    const result = await this.queryEngine
      .executeSql<PortfolioStocksUpcomingEarnings>`
        SELECT e.*
        FROM ${sql.raw(earningsView)} e
        WHERE e.portfolio_id = ${portfolioId}
          AND e.earnings_date >= CURRENT_DATE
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

    const tStart = Date.now();
    try {
      const results = await this.queryEngine
        .executeSql<PortfolioBenchmarkDrawdownValueTrend>`
        SELECT *
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
            .VW_PORTFOLIO_BENCHMARK_DRAWDOWN_VALUE_TREND
        )}
        WHERE portfolio_id = ${portfolioId}
          ${userScopeClause}
          AND valuation_date >= ${cutoffDateStr}
        ORDER BY valuation_date ASC
      `;
      this.logger.log(
        `[LATENCY] getPortfolioBenchmarkDrawdownValueTrend portfolioId=${portfolioId} rows=${
          results.rows.length
        } took ${Date.now() - tStart}ms`
      );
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
      FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_EVENTS
      )}
      WHERE portfolio_id = ${portfolioId}
    `;
    return result.rows;
  }

  async getStocksMetricsDetails(
    stockId: number
  ): Promise<StockMetricsDetails[]> {
    if (!stockId) throw new BadRequestException('Stock ID is required');

    const result = await this.queryEngine.executeSql<StockMetricsDetails>`
      SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_METRICS_DETAILS
      )}
      WHERE stock_id = ${stockId}
    `;
    return result.rows;
  }

  async getIndustryAverageMetricValues(
    sector: string
  ): Promise<IndustryAverageMetricValues[]> {
    if (!sector) throw new BadRequestException('Sector is required');

    const result = await this.queryEngine
      .executeSql<IndustryAverageMetricValues>`
      SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_INDUSTRY_AVERAGE_METRIC_VALUES
      )}
      WHERE sector = ${sector}
    `;
    return result.rows;
  }

  async getStockFlags(stockId: number): Promise<PortfolioStockFlag[]> {
    if (!stockId) throw new BadRequestException('Stock ID is required');

    const result = await this.queryEngine.executeSql<PortfolioStockFlag>`
      SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FLAGS
      )}
      WHERE stock_id = ${stockId}
    `;
    return result.rows;
  }
}

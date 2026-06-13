import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { BaseService } from '../../common/base.service';
import { SupportMailService } from './supportmail.service';
import {
  PortfolioSectorWiseStocksAllocation,
  PortfolioStocksMarketNews,
  PortfolioStocksMarketAlerts,
  PortfolioStocksUpcomingEarnings,
  PortfolioBenchmarkDrawdownValueTrend,
  PortfolioStocksDetails,
  PortfolioSummary,
  MarketSummary,
  PortfolioAiAnalysis,
  MarketAiAnalysis,
  PortfolioStocksEvents,
  StockMetricsDetails,
  IndustryAverageMetricValues,
  UpdatePortfolioStockQuantityRequest,
  UpdatePortfolioStockQuantityResponse,
  UpdatePortfolioStockActionRequest,
  UpdatePortfolioStockActionResponse,
  UpdatePortfolioStockPriorityRequest,
  UpdatePortfolioStockPriorityResponse,
  PortfolioStockFlag,
  PaginatedResponse,
  TickerSearch,
  IngestionTriggerResponse,
  IngestionStatusResponse,
  StockIngestionJobProgress,
} from '@ef-workspace/shared-utility';
import {
  SCHEMA_NAMES,
  VIEW_NAMES,
  TABLE_NAMES,
} from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';
import { sql, type SQL } from 'drizzle-orm';
import { applyYfinancePriceDataConfigToRows } from '../../common/yfinance-price-data.config';

/** Read a column from a raw SQL row when casing or driver shape differs. */
function readPgRowField(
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

@Injectable()
export class PortfolioService extends BaseService {
  private readonly logger = new Logger(PortfolioService.name);
  private readonly alertedFailedIngestionRequestIds = new Set<number>();

  /** Default / shared portfolio id (same as holdings-IDOR guard reads). */
  private static readonly SHARED_PORTFOLIO_ID = 4;

  private isPortfolioDebugLogsEnabled(): boolean {
    return process.env.PORTFOLIO_DEBUG_LOGS === 'true';
  }

  private logPortfolioDebug(message: string): void {
    if (this.isPortfolioDebugLogsEnabled()) {
      this.logger.log(message);
    }
  }

  private formatPortfolioDebugContext(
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

  private getDbErrorDetails(error: unknown): string {
    const e = error as {
      message?: string;
      code?: string;
      detail?: string;
      schema?: string;
      table?: string;
      column?: string;
      constraint?: string;
      stack?: string;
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

  private async withPortfolioTiming<T>(
    operation: string,
    phase: string,
    context: Record<string, unknown>,
    work: () => Promise<T>
  ): Promise<T> {
    const startedAt = Date.now();
    const formattedContext = this.formatPortfolioDebugContext(context);
    this.logPortfolioDebug(
      `[portfolio-debug] ${operation}.${phase}.start ${formattedContext}`
    );
    try {
      const result = await work();
      this.logPortfolioDebug(
        `[portfolio-debug] ${operation}.${phase}.success durationMs=${
          Date.now() - startedAt
        } ${formattedContext}`
      );
      return result;
    } catch (error) {
      this.logger.error(
        `[portfolio-debug] ${operation}.${phase}.error durationMs=${
          Date.now() - startedAt
        } ${formattedContext} ${this.getDbErrorDetails(error)}`,
        (error as { stack?: string })?.stack
      );
      throw error;
    }
  }

  constructor(
    @Inject('DATABASE_CONNECTION') database: NodePgDatabase,
    private readonly queryEngine: QueryEngine,
    private readonly configService: ConfigService,
    private readonly supportMailService: SupportMailService
  ) {
    super(database);
  }

  /**
   * Predicates on causality alias `cf` for portfolio / user market news. Matches Insights
   * `tab=direct`: valid mapping, **only** `entity_type = stock` and `relation_type = primary_stock`,
   * with source type controlled by the optional news source filter.
   * A DBeaver query on `canonical_ticker` alone will still show `country` / `country_context` rows;
   * those are excluded by this predicate set.
   */
  private causalityPrimaryStockNewsRowFilters(): SQL {
    return sql`LOWER(TRIM(COALESCE(cf.mapping_status, ''))) = 'valid'
      AND LOWER(TRIM(COALESCE(cf.entity_type, ''))) = 'stock'
      AND LOWER(TRIM(COALESCE(cf.relation_type, ''))) = 'primary_stock'`;
  }

  private checkPortfolioId(portfolioId: number) {
    if (!portfolioId) {
      throw new BadRequestException('Portfolio ID is required');
    }
  }

  /**
   * Invoked when `user_to_market_mapping` changes (e.g. admin market assignment).
   * Hook for any future server-side caches keyed by user; currently a no-op.
   */
  clearUserCache(userId: number): void {
    void userId;
  }

  /**
   * Private portfolios: owner or admin. Shared portfolio ({@link SHARED_PORTFOLIO_ID}): any
   * authenticated user may mutate rows (aligned with read access on identifiers); admins bypass.
   */
  private async assertPortfolioWriteAllowed(
    portfolioId: number,
    requestingUserId: number,
    role?: string
  ): Promise<void> {
    this.checkPortfolioId(portfolioId);
    if (role === 'admin') {
      return;
    }
    const ownerId = await this.getPortfolioOwnerId(portfolioId);
    if (
      portfolioId !== PortfolioService.SHARED_PORTFOLIO_ID &&
      ownerId !== requestingUserId
    ) {
      throw new ForbiddenException(
        'You are not authorized to modify this portfolio'
      );
    }
  }

  /**
   * Direct `POST /portfolio/ingest` must not target another user's portfolio (same rules as writes).
   */
  async ensurePortfolioIngestionAccess(
    portfolioId: number,
    requestingUserId: number,
    role?: string
  ): Promise<void> {
    await this.assertPortfolioWriteAllowed(portfolioId, requestingUserId, role);
  }

  /**
   * Clears any in-process portfolio caches (placeholder if no cache layer is wired).
   */
  flushCache(): void {
    this.logger.log('Portfolio cache flush completed (no-op)');
  }

  /**
   * Market-view tabs: driven by `transform_db.user_to_market_mapping` via {@link getAllowedMarkets}.
   *
   * Tabs are **one row per distinct `country_name_display`** from `vw_stocks_details` (see
   * {@link pickActiveMarketTabsFromCatalog}). Restricted users get **one tab per assigned token**
   * resolved against the catalog (match `country_name` first, then `country_name_display`) so we
   * never pull in unrelated regions that shared a loose filter on the full catalog.
   *
   * A synthetic **Global** tab is always included; the grid already scopes Global to assigned markets.
   */
  private pickActiveMarketTabsFromCatalog(
    catalog: { name: string; display_name: string }[],
    allowedMarkets: string[] | null
  ): { name: string; display_name: string }[] {
    const normKey = (s: string) => s.trim().toUpperCase();

    if (allowedMarkets === null) {
      const byDisplayNorm = new Map<
        string,
        { name: string; display_name: string }
      >();
      for (const row of catalog) {
        const disp = row.display_name || row.name;
        const dn = normKey(disp);
        if (!disp || dn === '') continue;
        if (!byDisplayNorm.has(dn)) {
          byDisplayNorm.set(dn, {
            name: row.name,
            display_name: disp,
          });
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
      picked.push({
        name: row.name,
        display_name: disp,
      });
    }

    return picked.sort((a, b) =>
      (a.display_name || '').localeCompare(b.display_name || '')
    );
  }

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

    const allowedMarkets = await this.getAllowedMarkets(userId);

    const normKey = (s: string) => s.trim().toUpperCase();
    const rows = this.pickActiveMarketTabsFromCatalog(catalog, allowedMarkets);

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
      const key = m.display_name;
      if (seenDisplay.has(key)) continue;
      seenDisplay.add(key);
      data.push(m);
    }

    // // Optional warmup: disabled by default to avoid cold-start contention
    // // with first visible page queries (market summary/grid/cards).
    // const enableWarmup = process.env.ENABLE_MARKET_CACHE_WARMUP === 'true';
    // if (enableWarmup) {
    //   const marketsToWarm = data.map((m) => m.display_name);
    //   setTimeout(() => {
    //     void this.warmupUserCache(userId, marketsToWarm).catch((err) =>
    //       this.logger.error(
    //         `Error during cache warmup for user ${userId}: ${err.message}`
    //       )
    //     );
    //   }, 1500);
    // }

    return data;
  }

  /**
   * Proactively warms up the cache for the most likely accessed markets.
   * This runs in the background to ensure data is ready when the user navigates.
   */
  // private async warmupUserCache(userId: number, marketDisplayNames: string[]): Promise<void> {
  //   // Keep warmup narrow to avoid DB contention on initial navigation.
  //   const marketsToWarm = ['Global', ...marketDisplayNames.slice(0, 1)];
  //   const uniqueMarkets = [...new Set(marketsToWarm)];

  //   this.logger.log(`Warming up cache for user ${userId} for markets (display names): ${uniqueMarkets.join(', ')}`);

  //   // Execute warmup calls in parallel, but don't await them in the main flow
  //   Promise.all(
  //     uniqueMarkets.map((market) =>
  //       this.getMarketSummary(market, userId).catch((e) =>
  //         this.logger.error(`Warmup failed for market ${market}: ${e.message}`)
  //       )
  //     )
  //   ).then(() => {
  //     this.logger.log(`Cache warmup completed for user ${userId}`);
  //   });
  // }

  async getUserPortfolios(userId: number): Promise<any[]> {
    const portfolios = await this.queryEngine.executeSql<any>`
      SELECT portfolio_id, portfolio_name, owner_id, user_id, created_at 
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
      WHERE user_id = ${userId} OR portfolio_id = 4
      ORDER BY portfolio_id ASC
    `;
    return portfolios.rows;
  }

  /**
   * News from `vw_stock_causality_news_feed` for portfolio holdings. Same causality rules as
   * Insights `tab=direct`: `mapping_status = valid`, `entity_type = stock`, `relation_type = primary_stock`,
   * with optional source type / assignment / grid filters.
   */
  async getPortfolioNews(
    portfolioId: number,
    limit = 250,
    offset = 0,
    sectors?: string[],
    sentiments?: string[],
    sourceTypes?: string[],
    userId?: number
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    this.checkPortfolioId(portfolioId);

    const uid =
      userId != null && Number.isFinite(Number(userId)) ? Number(userId) : NaN;
    const displayLabels = Number.isFinite(uid)
      ? await this.resolveAssignmentDisplayLabels(uid)
      : null;
    const assignmentSql =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
        ? sql`AND FALSE`
        : sql`AND ${this.buildAssignedMarketDisplayClause(
            'det',
            displayLabels
          )}`;

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;
    const sectorFilter = this.buildStocksGridSectorFilterSql(sectors, 'det');
    const sentimentFilter = this.buildStocksGridSentimentFilterSql(
      sentiments,
      'det'
    );
    const sourceTypeFilter = this.buildNewsSourceTypeFilterSql(sourceTypes);
    const causalityNewsView = sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_CAUSALITY_NEWS_FEED
    );
    /** Per-stock `LATERAL … LIMIT 150` avoids scanning all causality rows per stock before trimming. */
    const rows = await this.queryEngine.executeSql<PortfolioStocksMarketNews>`
        WITH active_stocks AS (
          SELECT DISTINCT ps.stock_id
          FROM ${sql.raw(
            TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
          )} ps
          WHERE ps.portfolio_id = ${portfolioId}
            AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
        ),
        lateral_news AS (
          SELECT
            x.news_item_id,
            x.stock_id,
            x.ticker,
            x.headline,
            x.source_name,
            x.source_domain,
            x.published_at,
            x.fetched_at,
            x.canonical_url,
            x.sentiment_score,
            x.sentiment_label,
            x.source_type,
            x.canonical_ticker,
            x.sort_ts
          FROM active_stocks a
          INNER JOIN LATERAL (
            SELECT
              cf.news_item_id,
              cf.stock_id,
              cf.ticker,
              cf.headline,
              cf.source_name,
              cf.source_domain,
              cf.published_at,
              cf.fetched_at,
              cf.canonical_url,
              CASE
                WHEN trim(both ' ' from coalesce(cf.sentiment_score::text, '')) ~ '^[-+]?[0-9]+(\\.[0-9]+)?([eE][-+]?[0-9]+)?$'
                THEN trim(both ' ' from cf.sentiment_score::text)::double precision
                ELSE 0::double precision
              END AS sentiment_score,
              cf.sentiment_label,
              cf.source_type,
              s.canonical_ticker,
              COALESCE(cf.published_at, cf.fetched_at) AS sort_ts
            FROM ${causalityNewsView} cf
            INNER JOIN ${sql.raw(
              TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
            )} s ON s.stock_id = cf.stock_id
            INNER JOIN ${sql.raw(
              VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
            )} det ON det.stock_id = cf.stock_id
            WHERE cf.stock_id = a.stock_id
              AND ${this.causalityPrimaryStockNewsRowFilters()}
              AND COALESCE(cf.published_at, cf.fetched_at)
                >= (CURRENT_TIMESTAMP - INTERVAL '540 days')
              ${assignmentSql}
              ${sectorFilter}
              ${sentimentFilter}
              ${sourceTypeFilter}
            ORDER BY sort_ts DESC NULLS LAST, cf.fetched_at DESC NULLS LAST
            LIMIT 150
          ) x ON true
        )
        SELECT
          ${portfolioId}::int AS portfolio_id,
          (abs(
            hashtext(
              COALESCE(lateral_news.news_item_id::text, '')
              || '|'
              || lateral_news.stock_id::text
              || '|'
              || COALESCE(
                lateral_news.published_at::text,
                lateral_news.fetched_at::text,
                ''
              )
            )
          ) % 2147483647)::int AS news_id,
          lateral_news.stock_id,
          COALESCE(lateral_news.ticker, s2.ticker)::text AS stock_symbol,
          COALESCE(lateral_news.headline, '')::text AS headline,
          COALESCE(lateral_news.headline, '')::text AS description,
          COALESCE(
            NULLIF(TRIM(COALESCE(lateral_news.source_name, '')), ''),
            NULLIF(TRIM(COALESCE(lateral_news.source_domain, '')), ''),
            ''
          )::text AS source,
          COALESCE(lateral_news.published_at, lateral_news.fetched_at)::text AS published_date,
          COALESCE(lateral_news.canonical_url, '')::text AS url,
          COALESCE(lateral_news.ticker, s2.ticker, '')::text AS stock_company,
          lateral_news.sentiment_score,
          COALESCE(
            NULLIF(TRIM(COALESCE(lateral_news.sentiment_label::text, '')), ''),
            'Neutral'
          )::text AS sentiment_label,
          COALESCE(lateral_news.fetched_at, lateral_news.published_at)::text AS created_at,
          0::int AS user_id,
          ''::text AS market_name,
          COALESCE(lateral_news.source_type, '')::text AS source_type,
          lateral_news.canonical_ticker
        FROM lateral_news
        INNER JOIN ${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
        )} s2 ON s2.stock_id = lateral_news.stock_id
        ORDER BY lateral_news.sort_ts DESC NULLS LAST, lateral_news.stock_id DESC
        LIMIT ${fetchLimit} OFFSET ${offset}
      `;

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

    const result = {
      data: pageRows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };

    return result;
  }

  async getSectorWisePortfolioStocksAllocation(
    portfolioId: number,
    userId?: number
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    this.checkPortfolioId(portfolioId);

    const numUserId = userId != null ? Number(userId) : NaN;

    const userScopeClause = Number.isFinite(numUserId)
      ? sql`AND user_id = ${numUserId}`
      : sql``;

    try {
      const sectorWisePortfolioStocksAllocation = await this.queryEngine
        .executeSql<PortfolioSectorWiseStocksAllocation>`
        SELECT * 
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
            .VW_SECTORWISE_PORTFOLIO_STOCKS_ALLOCATION
        )}
        WHERE portfolio_id = ${portfolioId}
        ${userScopeClause}
      `;

      const result = sectorWisePortfolioStocksAllocation.rows;

      return result;
    } catch (error: unknown) {
      const fromCause = this.extractDatabaseError(error);
      const errObj = error as { code?: string; message?: string };
      const code = fromCause?.code ?? errObj?.code;
      const message = fromCause?.message ?? errObj?.message ?? String(error);
      this.logger.error(
        `getSectorWisePortfolioStocksAllocation failed portfolioId=${portfolioId} view=${
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
            .VW_SECTORWISE_PORTFOLIO_STOCKS_ALLOCATION
        } pgCode=${code ?? 'n/a'}: ${message}`
      );
      throw new InternalServerErrorException(
        'Failed to load sector allocation for this portfolio'
      );
    }
  }

  async getPortfolioAlerts(
    portfolioId: number,
    limit = 250,
    offset = 0,
    sectors?: string[],
    sentiments?: string[],
    userId?: number
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    this.checkPortfolioId(portfolioId);

    const uid =
      userId != null && Number.isFinite(Number(userId)) ? Number(userId) : NaN;
    const displayLabels = Number.isFinite(uid)
      ? await this.resolveAssignmentDisplayLabels(uid)
      : null;
    const assignmentSql =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
        ? sql`AND FALSE`
        : sql`AND ${this.buildAssignedMarketDisplayClause(
            'det',
            displayLabels
          )}`;

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;
    const sectorFilter = this.buildStocksGridSectorFilterSql(sectors, 'det');
    const sentimentFilter = this.buildStocksGridSentimentFilterSql(
      sentiments,
      'det'
    );
    const rows = await this.queryEngine.executeSql<PortfolioStocksMarketAlerts>`
        WITH active_stocks AS (
          SELECT DISTINCT ps.stock_id
          FROM ${sql.raw(
            TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
          )} ps
          WHERE ps.portfolio_id = ${portfolioId}
            AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
        )
        SELECT
          ${portfolioId}::int AS portfolio_id,
          v.alert_id,
          v.stock_id,
          COALESCE(v.stock_symbol, s.ticker)::text AS stock_symbol,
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
          s.canonical_ticker
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_MARKET_ALERTS
        )} v
        JOIN active_stocks a ON a.stock_id = v.stock_id
        JOIN ${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
        )} s ON v.stock_id = s.stock_id
        JOIN ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
        )} det ON det.stock_id = v.stock_id
        WHERE UPPER(TRIM(COALESCE(v.alert_type, ''))) NOT IN ('NEWS', 'COMPANY_ANNOUNCEMENT')
          ${assignmentSql}
          ${sectorFilter}
          ${sentimentFilter}
        ORDER BY COALESCE(v.alert_date, v.created_at) DESC, v.alert_id DESC
        LIMIT ${fetchLimit} OFFSET ${offset}
      `;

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

    const result = {
      data: pageRows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };

    return result;
  }

  async getPortfolioUpcomingEarnings(
    portfolioId: number,
    sectors?: string[],
    sentiments?: string[],
    userId?: number
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    this.checkPortfolioId(portfolioId);

    const uid =
      userId != null && Number.isFinite(Number(userId)) ? Number(userId) : NaN;
    const displayLabels = Number.isFinite(uid)
      ? await this.resolveAssignmentDisplayLabels(uid)
      : null;
    const assignmentSql =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
        ? sql`AND FALSE`
        : sql`AND ${this.buildAssignedMarketDisplayClause(
            'det',
            displayLabels
          )}`;

    const earningsView =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
        .VW_PORTFOLIO_STOCKS_UPCOMING_EARNINGS;

    const portfolioUpcomingEarnings = await this.queryEngine
      .executeSql<PortfolioStocksUpcomingEarnings>`
        WITH eligible AS (
          SELECT DISTINCT det.stock_id
          FROM ${sql.raw(
            TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
          )} ps
          INNER JOIN ${sql.raw(
            VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
          )} det ON det.stock_id = ps.stock_id
          WHERE ps.portfolio_id = ${portfolioId}
            AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
            ${assignmentSql}
            ${this.buildStocksGridSectorFilterSql(sectors, 'det')}
            ${this.buildStocksGridSentimentFilterSql(sentiments, 'det')}
        )
        SELECT e.*
        FROM ${sql.raw(earningsView)} e
        WHERE e.portfolio_id = ${portfolioId}
          AND e.earnings_date >= CURRENT_DATE
          AND e.stock_id IN (SELECT stock_id FROM eligible)
        ORDER BY e.earnings_date ASC
      `;

    const result = portfolioUpcomingEarnings.rows;

    return result;
  }

  async getPortfolioBenchmarkDrawdownValueTrend(
    portfolioId: number,
    days = 90,
    userId?: number
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    this.checkPortfolioId(portfolioId);

    const numUserId = userId != null ? Number(userId) : NaN;

    const userScopeClause = Number.isFinite(numUserId)
      ? sql`AND user_id = ${numUserId}`
      : sql``;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffDateStr = cutoffDate.toISOString().split('T')[0];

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

    const result = results.rows;

    return result;
  }

  /**
   * Market-scoped user news from `vw_stock_causality_news_feed`. Same `stock` / `primary_stock` /
   * valid-mapping filters as {@link getPortfolioNews}.
   */
  async getUserPortfolioNews(
    userId: number,
    countryName?: string,
    limit = 250,
    offset = 0,
    sectors?: string[],
    sentiments?: string[],
    sourceTypes?: string[]
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    const debugContext = {
      userId,
      country: countryName || 'Global',
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes,
    };
    const displayLabels = await this.withPortfolioTiming(
      'getUserPortfolioNews',
      'resolveAssignments',
      debugContext,
      () => this.resolveAssignmentDisplayLabels(userId)
    );
    const c = (countryName || '').trim();
    const isGlobal = !c || c.toLowerCase() === 'global';
    const unrestricted = displayLabels === null;
    this.logPortfolioDebug(
      `[portfolio-debug] getUserPortfolioNews.scope ${this.formatPortfolioDebugContext(
        {
          ...debugContext,
          isGlobal,
          unrestricted,
          assignmentCount: displayLabels?.length ?? 'unrestricted',
        }
      )}`
    );
    const eligibleStocksCte = this.buildUserPortfolioEligibleStocksCte(
      userId,
      countryName,
      displayLabels,
      sectors,
      sentiments
    );

    const causalityNewsViewUser = sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_CAUSALITY_NEWS_FEED
    );

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;
    const sourceTypeFilter = this.buildNewsSourceTypeFilterSql(sourceTypes);

    const rows = await this.withPortfolioTiming(
      'getUserPortfolioNews',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<PortfolioStocksMarketNews>`
        WITH ${eligibleStocksCte},
        lateral_news AS (
          SELECT
            x.news_item_id,
            x.stock_id,
            x.ticker,
            x.headline,
            x.source_name,
            x.source_domain,
            x.published_at,
            x.fetched_at,
            x.canonical_url,
            x.sentiment_score,
            x.sentiment_label,
            x.source_type,
            x.canonical_ticker,
            x.sort_ts
          FROM eligible_stocks es
          INNER JOIN LATERAL (
            SELECT
              cf.news_item_id,
              cf.stock_id,
              cf.ticker,
              cf.headline,
              cf.source_name,
              cf.source_domain,
              cf.published_at,
              cf.fetched_at,
              cf.canonical_url,
              CASE
                WHEN trim(both ' ' from coalesce(cf.sentiment_score::text, '')) ~ '^[-+]?[0-9]+(\\.[0-9]+)?([eE][-+]?[0-9]+)?$'
                THEN trim(both ' ' from cf.sentiment_score::text)::double precision
                ELSE 0::double precision
              END AS sentiment_score,
              cf.sentiment_label,
              cf.source_type,
              s.canonical_ticker,
              COALESCE(cf.published_at, cf.fetched_at) AS sort_ts
            FROM ${causalityNewsViewUser} cf
            INNER JOIN ${sql.raw(
              TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
            )} s ON s.stock_id = cf.stock_id
            WHERE cf.stock_id = es.stock_id
              AND ${this.causalityPrimaryStockNewsRowFilters()}
              AND COALESCE(cf.published_at, cf.fetched_at)
                >= (CURRENT_TIMESTAMP - INTERVAL '540 days')
              ${sourceTypeFilter}
            ORDER BY sort_ts DESC NULLS LAST, cf.fetched_at DESC NULLS LAST
            LIMIT 150
          ) x ON true
        )
        SELECT
          0::int AS portfolio_id,
          (abs(
            hashtext(
              COALESCE(lateral_news.news_item_id::text, '')
              || '|'
              || lateral_news.stock_id::text
              || '|'
              || COALESCE(
                lateral_news.published_at::text,
                lateral_news.fetched_at::text,
                ''
              )
            )
          ) % 2147483647)::int AS news_id,
          lateral_news.stock_id,
          COALESCE(lateral_news.ticker, s2.ticker)::text AS stock_symbol,
          COALESCE(lateral_news.headline, '')::text AS headline,
          COALESCE(lateral_news.headline, '')::text AS description,
          COALESCE(
            NULLIF(TRIM(COALESCE(lateral_news.source_name, '')), ''),
            NULLIF(TRIM(COALESCE(lateral_news.source_domain, '')), ''),
            ''
          )::text AS source,
          COALESCE(lateral_news.published_at, lateral_news.fetched_at)::text AS published_date,
          COALESCE(lateral_news.canonical_url, '')::text AS url,
          COALESCE(lateral_news.ticker, s2.ticker, '')::text AS stock_company,
          lateral_news.sentiment_score,
          COALESCE(
            NULLIF(TRIM(COALESCE(lateral_news.sentiment_label::text, '')), ''),
            'Neutral'
          )::text AS sentiment_label,
          COALESCE(lateral_news.fetched_at, lateral_news.published_at)::text AS created_at,
          0::int AS user_id,
          ''::text AS market_name,
          COALESCE(lateral_news.source_type, '')::text AS source_type,
          lateral_news.canonical_ticker
        FROM lateral_news
        INNER JOIN ${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
        )} s2 ON s2.stock_id = lateral_news.stock_id
        ORDER BY lateral_news.sort_ts DESC NULLS LAST, lateral_news.canonical_ticker ASC, lateral_news.ticker ASC
        LIMIT ${fetchLimit} OFFSET ${offset}
      `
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

    const result = {
      data: pageRows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
    this.logPortfolioDebug(
      `[portfolio-debug] getUserPortfolioNews.result ${this.formatPortfolioDebugContext(
        {
          ...debugContext,
          fetchedRows: rows.rows.length,
          returnedRows: pageRows.length,
          hasNextPage,
        }
      )}`
    );

    return result;
  }

  async getUserPortfolioAlerts(
    userId: number,
    countryName?: string,
    limit = 250,
    offset = 0,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    const debugContext = {
      userId,
      country: countryName || 'Global',
      limit,
      offset,
      sectors,
      sentiments,
    };
    const displayLabels = await this.withPortfolioTiming(
      'getUserPortfolioAlerts',
      'resolveAssignments',
      debugContext,
      () => this.resolveAssignmentDisplayLabels(userId)
    );
    const c = (countryName || '').trim();
    const isGlobal = !c || c.toLowerCase() === 'global';
    const unrestricted = displayLabels === null;
    this.logPortfolioDebug(
      `[portfolio-debug] getUserPortfolioAlerts.scope ${this.formatPortfolioDebugContext(
        {
          ...debugContext,
          isGlobal,
          unrestricted,
          assignmentCount: displayLabels?.length ?? 'unrestricted',
        }
      )}`
    );
    const eligibleStocksCte = this.buildUserPortfolioEligibleStocksCte(
      userId,
      countryName,
      displayLabels,
      sectors,
      sentiments
    );

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;
    const rows = await this.withPortfolioTiming(
      'getUserPortfolioAlerts',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<PortfolioStocksMarketAlerts>`
        WITH ${eligibleStocksCte}
        SELECT DISTINCT ON (v.alert_date, s.canonical_ticker, v.stock_id, v.alert_type) v.*, s.canonical_ticker
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_ALERTS
        )} v
        JOIN ${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
        )} s ON v.stock_id = s.stock_id
        WHERE 1=1
          AND UPPER(TRIM(COALESCE(v.alert_type, ''))) NOT IN ('NEWS', 'COMPANY_ANNOUNCEMENT')
          AND v.stock_id IN (SELECT stock_id FROM eligible_stocks)
        ORDER BY v.alert_date DESC, s.canonical_ticker, v.stock_id, v.alert_type, v.created_at DESC
        LIMIT ${fetchLimit} OFFSET ${offset}
      `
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

    const result = {
      data: pageRows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
    this.logPortfolioDebug(
      `[portfolio-debug] getUserPortfolioAlerts.result ${this.formatPortfolioDebugContext(
        {
          ...debugContext,
          fetchedRows: rows.rows.length,
          returnedRows: pageRows.length,
          hasNextPage,
        }
      )}`
    );

    return result;
  }

  async getUserPortfolioUpcomingEarnings(
    userId: number,
    countryName?: string,
    limit = 100,
    offset = 0,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    const debugContext = {
      userId,
      country: countryName || 'Global',
      limit,
      offset,
      sectors,
      sentiments,
    };
    const displayLabels = await this.withPortfolioTiming(
      'getUserPortfolioUpcomingEarnings',
      'resolveAssignments',
      debugContext,
      () => this.resolveAssignmentDisplayLabels(userId)
    );
    const c = (countryName || '').trim();
    const isGlobal = !c || c.toLowerCase() === 'global';
    const unrestricted = displayLabels === null;
    this.logPortfolioDebug(
      `[portfolio-debug] getUserPortfolioUpcomingEarnings.scope ${this.formatPortfolioDebugContext(
        {
          ...debugContext,
          isGlobal,
          unrestricted,
          assignmentCount: displayLabels?.length ?? 'unrestricted',
        }
      )}`
    );

    const eligibleStocksCte = this.buildUserPortfolioEligibleStocksCte(
      userId,
      countryName,
      displayLabels,
      sectors,
      sentiments
    );

    const results = await this.withPortfolioTiming(
      'getUserPortfolioUpcomingEarnings',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<PortfolioStocksUpcomingEarnings>`
      WITH ${eligibleStocksCte}
      SELECT v.*, s.canonical_ticker
      FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
          .VW_PORTFOLIO_STOCKS_UPCOMING_EARNINGS
      )} v
      JOIN ${sql.raw(
        TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
      )} s ON v.stock_id = s.stock_id
      WHERE 1=1
      AND v.earnings_date >= CURRENT_DATE
      AND v.stock_id IN (SELECT stock_id FROM eligible_stocks)
      ORDER BY v.earnings_date ASC, COALESCE(s.canonical_ticker, v.ticker), v.stock_id
      LIMIT ${limit} OFFSET ${offset}
    `
    );

    const result = results.rows;
    this.logPortfolioDebug(
      `[portfolio-debug] getUserPortfolioUpcomingEarnings.result ${this.formatPortfolioDebugContext(
        {
          ...debugContext,
          returnedRows: result.length,
        }
      )}`
    );
    return result;
  }

  async getSectorWiseUserStocksAllocation(
    userId: number,
    countryName?: string
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    const displayLabels = await this.resolveAssignmentDisplayLabels(userId);
    let marketFilter = sql``;
    if (displayLabels === null) {
      marketFilter = sql``;
    } else if (displayLabels.length === 0) {
      marketFilter = sql`AND FALSE`;
    } else {
      marketFilter = sql`AND ${this.buildAssignedMarketDisplayClause(
        'v',
        displayLabels
      )}`;
    }

    if (countryName && countryName !== 'Global') {
      marketFilter = sql`${marketFilter} AND v.country_name_display = ${countryName}`;
    }

    const results = await this.queryEngine
      .executeSql<PortfolioSectorWiseStocksAllocation>`
      WITH portfolio_holdings AS (
        SELECT
          ps.stock_id,
          MAX(ps.quantity) as quantity,
          MAX(ps.action) as action
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)} p
          ON ps.portfolio_id = p.portfolio_id
        WHERE p.user_id = ${userId}
          AND (ps.action IS NULL OR LOWER(ps.action) != 'delete')
        GROUP BY ps.stock_id
      ),
      UserStocks AS (
        SELECT
          s.sector,
          ph.quantity * md.price_usd as value_usd
        FROM portfolio_holdings ph
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
          ON ph.stock_id = s.stock_id
        JOIN ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
        )} v
          ON ph.stock_id = v.stock_id
        JOIN ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_DATA_LATEST
        )} md
          ON ph.stock_id = md.stock_id
        WHERE (ph.action IS NULL OR LOWER(ph.action) != 'delete')
          ${marketFilter}
      ),
      TotalValue AS (
        SELECT COALESCE(SUM(value_usd), 0) as total FROM UserStocks
      )
      SELECT 
        s.sector,
        SUM(ph.quantity * md.price_usd) as value_usd,
        CASE WHEN (SELECT total FROM TotalValue) > 0 
          THEN (SUM(ph.quantity * md.price_usd) / (SELECT total FROM TotalValue)) * 100 
          ELSE 0 END as allocation_pct
      FROM portfolio_holdings ph
      JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
        ON ph.stock_id = s.stock_id
      JOIN ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} v
        ON ph.stock_id = v.stock_id
      JOIN ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_DATA_LATEST
      )} md
        ON ph.stock_id = md.stock_id
      WHERE (ph.action IS NULL OR LOWER(ph.action) != 'delete')
        ${marketFilter}
      GROUP BY s.sector
      ORDER BY allocation_pct DESC
    `;

    const result = results.rows;
    return result;
  }

  async getUserPortfolioBenchmarkDrawdownValueTrend(
    userId: number,
    countryName?: string,
    days = 90
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    const debugContext = { userId, country: countryName || 'Global', days };
    const displayLabels = await this.withPortfolioTiming(
      'getUserPortfolioBenchmarkDrawdownValueTrend',
      'resolveAssignments',
      debugContext,
      () => this.resolveAssignmentDisplayLabels(userId)
    );
    const c = (countryName || '').trim();
    const isGlobal = !c || c.toLowerCase() === 'global';
    const assignmentFilter =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
        ? sql`AND FALSE`
        : sql`AND ${this.buildAssignedMarketDisplayClause(
            's',
            displayLabels
          )}`;
    const countryFilter = !isGlobal
      ? sql`AND s.country_name_display = ${c}`
      : sql``;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffDateStr = cutoffDate.toISOString().split('T')[0];

    const results = await this.withPortfolioTiming(
      'getUserPortfolioBenchmarkDrawdownValueTrend',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<PortfolioBenchmarkDrawdownValueTrend>`
      WITH portfolio_holdings AS (
        SELECT
          ps.stock_id,
          MAX(ps.quantity) AS quantity
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)} p
          ON p.portfolio_id = ps.portfolio_id
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
          ON s.stock_id = ps.stock_id
         AND s.is_peer = false
        WHERE p.user_id = ${userId}
          AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
          ${assignmentFilter}
          ${countryFilter}
        GROUP BY ps.stock_id
      )
      SELECT
        spd.price_date AS valuation_date,
        SUM(
          ph.quantity *
          CASE
            WHEN spd.currency_code IS NULL THEN NULL
            WHEN upper(spd.currency_code::text) = 'USD' THEN spd.price
            ELSE spd.price * fr.exchange_rate
          END
        ) AS portfolio_value_usd,
        NULL::numeric AS benchmark_value_usd,
        NULL::varchar AS benchmark_name,
        NULL::numeric AS drawdown_value_usd
      FROM portfolio_holdings ph
      JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS_PRICE_DATA)} spd
        ON spd.stock_id = ph.stock_id
       AND spd.price_date >= ${cutoffDateStr}
      LEFT JOIN ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_FOREX_RATES
      )} fr
        ON upper(spd.currency_code::text) = upper(fr.source_currency::text)
       AND fr.target_currency::text = 'USD'
      GROUP BY spd.price_date
      ORDER BY spd.price_date ASC
    `
    );

    this.logPortfolioDebug(
      `[portfolio-debug] getUserPortfolioBenchmarkDrawdownValueTrend.result ${this.formatPortfolioDebugContext(
        { ...debugContext, returnedRows: results.rows.length }
      )}`
    );
    return results.rows;
  }

  /**
   * Market grid: `country_name_display` tab + optional assignment scope (**resolved display labels only**).
   * `displayLabels === null` → unrestricted. `[]` → no rows. Otherwise OR-match on `v.country_name_display`.
   */
  private buildVwStocksDetailsMarketFilter(
    country: string | undefined,
    displayLabels: string[] | null
  ) {
    const c = (country || '').trim();
    const isGlobal = !c || c.toLowerCase() === 'global';

    let assignmentClause = sql``;
    if (displayLabels === null) {
      assignmentClause = sql``;
    } else if (displayLabels.length === 0) {
      assignmentClause = sql`AND FALSE`;
    } else {
      assignmentClause = sql`AND ${this.buildAssignedMarketDisplayClause(
        'v',
        displayLabels
      )}`;
    }

    let marketFilter = assignmentClause;
    if (!isGlobal) {
      marketFilter = sql`${marketFilter} AND v.country_name_display = ${c}`;
    }
    return marketFilter;
  }

  private buildStocksGridOrderBySql(sortBy?: string, sortOrder?: string) {
    const direction =
      (sortOrder || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    const sortMap: Record<string, string> = {
      canonical_ticker: 'COALESCE(t.canonical_ticker, t.ticker)',
      country_name_display: 't.country_name_display',
      company_name: 't.company_name',
      quantity: 't.quantity',
      last_price_usd: 't.last_price_usd',
      value_usd: 't.value_usd',
      // Frontend "Value" column uses colId "position_value_local".
      // Prefer local-currency value; fallback to USD if local is unavailable.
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

    // Explicit header sort should be primary for asc/desc behavior users expect.
    // Keep deterministic tie-breakers for stable pagination across requests.
    return sql`${sql.raw(sortExpr)} ${sql.raw(
      direction
    )} NULLS LAST, t.last_updated DESC NULLS LAST, t.stock_id DESC`;
  }

  private buildStocksGridSectorFilterSql(sectors?: string[], alias = 't') {
    if (!sectors || sectors.length === 0) return sql``;
    return sql`AND COALESCE(${sql.raw(alias)}.sector, '') IN (${sql.join(
      sectors.map((s) => sql`${s}`),
      sql`, `
    )})`;
  }

  private buildStocksGridSentimentFilterSql(
    sentiments?: string[],
    alias = 't'
  ) {
    if (!sentiments || sentiments.length === 0) return sql``;
    const normalized = sentiments
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (normalized.length === 0) return sql``;

    const clauses: any[] = [];
    if (normalized.includes('bullish')) {
      clauses.push(
        sql`(LOWER(COALESCE(${sql.raw(
          alias
        )}.sentiment_label, '')) LIKE '%bullish%' OR LOWER(COALESCE(${sql.raw(
          alias
        )}.sentiment_label, '')) LIKE '%positive%' OR ${sql.raw(
          alias
        )}.sentiment_score > 0.1)`
      );
    }
    if (normalized.includes('bearish')) {
      clauses.push(
        sql`(LOWER(COALESCE(${sql.raw(
          alias
        )}.sentiment_label, '')) LIKE '%bearish%' OR LOWER(COALESCE(${sql.raw(
          alias
        )}.sentiment_label, '')) LIKE '%negative%' OR ${sql.raw(
          alias
        )}.sentiment_score < -0.1)`
      );
    }
    if (normalized.includes('neutral')) {
      clauses.push(
        sql`((LOWER(COALESCE(${sql.raw(
          alias
        )}.sentiment_label, '')) NOT LIKE '%bullish%' AND LOWER(COALESCE(${sql.raw(
          alias
        )}.sentiment_label, '')) NOT LIKE '%positive%' AND LOWER(COALESCE(${sql.raw(
          alias
        )}.sentiment_label, '')) NOT LIKE '%bearish%' AND LOWER(COALESCE(${sql.raw(
          alias
        )}.sentiment_label, '')) NOT LIKE '%negative%') AND (${sql.raw(
          alias
        )}.sentiment_score IS NULL OR (${sql.raw(
          alias
        )}.sentiment_score >= -0.1 AND ${sql.raw(
          alias
        )}.sentiment_score <= 0.1)))`
      );
    }
    if (clauses.length === 0) return sql``;

    return sql`AND (${sql.join(clauses, sql` OR `)})`;
  }

  /**
   * Portfolio-page market endpoints should use the same stock universe as the
   * market grid: the current user's portfolios plus the shared default
   * portfolio. For Global/unrestricted users this avoids scanning every stock in
   * the semantic views before pagination.
   */
  private buildUserPortfolioEligibleStocksCte(
    userId: number,
    countryName?: string,
    displayLabels?: string[] | null,
    sectors?: string[],
    sentiments?: string[]
  ): SQL {
    const c = (countryName || '').trim();
    const isGlobal = !c || c.toLowerCase() === 'global';
    const unrestricted = displayLabels === null;
    const needsDetailsFilter =
      !isGlobal ||
      !unrestricted ||
      !!sectors?.length ||
      !!sentiments?.length;

    const detailsFilter = needsDetailsFilter
      ? sql`AND EXISTS (
          SELECT 1
          FROM ${sql.raw(
            VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
          )} det
          WHERE det.stock_id = ps.stock_id
            ${
              !unrestricted
                ? (displayLabels || []).length === 0
                  ? sql`AND FALSE`
                  : sql`AND ${this.buildAssignedMarketDisplayClause(
                      'det',
                      displayLabels || []
                    )}`
                : sql``
            }
            ${!isGlobal ? sql`AND det.country_name_display = ${c}` : sql``}
            ${this.buildStocksGridSectorFilterSql(sectors, 'det')}
            ${this.buildStocksGridSentimentFilterSql(sentiments, 'det')}
          LIMIT 1
        )`
      : sql``;

    return sql`eligible_stocks AS (
      SELECT DISTINCT ps.stock_id
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
      JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)} p
        ON p.portfolio_id = ps.portfolio_id
      WHERE (p.user_id = ${userId} OR p.portfolio_id = ${PortfolioService.SHARED_PORTFOLIO_ID})
        AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
        ${detailsFilter}
    )`;
  }

  private buildNewsSourceTypeFilterSql(sourceTypes?: string[], alias = 'cf') {
    const normalized = (sourceTypes || [])
      .map((sourceType) => sourceType.trim().toLowerCase())
      .filter((sourceType) => sourceType && sourceType !== 'all');

    if (normalized.length === 0) return sql``;

    return sql`AND LOWER(TRIM(COALESCE(${sql.raw(
      alias
    )}.source_type, ''))) IN (${sql.join(
      normalized.map((sourceType) => sql`${sourceType}`),
      sql`, `
    )})`;
  }

  private async getAllowedMarkets(
    userId: number | undefined
  ): Promise<string[] | null> {
    if (!userId) return null;

    const result = await this.queryEngine.executeSql`
      SELECT market_name FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_USER_TO_MARKET_MAPPING
      )}
      WHERE user_id = ${userId}
    `;
    const rawMarkets = result.rows.map((row: any) => row.market_name);
    const markets = rawMarkets.flatMap((m) =>
      m
        ? (m as string)
            .split(',')
            .map((s: string) => s.trim())
            .filter((s: string) => !!s)
        : []
    );

    // If 'Global' is assigned or no mappings exist, treat as full access (null filters)
    const finalMarkets =
      markets.includes('Global') || markets.length === 0 ? null : markets;

    return finalMarkets;
  }

  /** Distinct regions from `vw_stocks_details` (maps assignment tokens → canonical display labels). */
  private async getVwStocksCountryCatalog(): Promise<
    { name: string; display_name: string }[]
  > {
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
    return catalog;
  }

  /**
   * Map tokens from `user_to_market_mapping` to canonical **`country_name_display`** strings using the
   * semantic catalog (matches internal `country_name` OR display so CHINA / China both resolve to one label).
   */
  private resolveMarketTokensToDisplayLabels(
    tokens: string[],
    catalog: { name: string; display_name: string }[]
  ): string[] {
    const normKey = (s: string) => s.trim().toUpperCase();
    const displays = new Set<string>();
    for (const token of tokens) {
      const nt = normKey(token);
      const row =
        catalog.find((r) => normKey(r.name) === nt) ||
        catalog.find((r) => !!r.display_name && normKey(r.display_name) === nt);
      if (row?.display_name?.trim()) {
        displays.add(row.display_name.trim());
      }
    }
    return Array.from(displays);
  }

  /**
   * `null` = unrestricted (Global access). Non-null array = filter strictly to these **`country_name_display`** values.
   * Empty array = restricted user but no catalog match for assignments → no rows.
   */
  private async resolveAssignmentDisplayLabels(
    userId: number
  ): Promise<string[] | null> {
    const allowed = await this.getAllowedMarkets(userId);
    if (allowed === null) return null;
    const catalog = await this.getVwStocksCountryCatalog();
    return this.resolveMarketTokensToDisplayLabels(allowed, catalog);
  }

  /** SQL: row matches one of the resolved display labels (never uses `country_name`). */
  private buildAssignedMarketDisplayClause(
    tableAlias: string,
    displayLabels: string[]
  ) {
    const cd = `${tableAlias}.country_name_display`;
    const parts = displayLabels.map(
      (d) => sql`upper(trim(COALESCE(${sql.raw(cd)}, ''))) = upper(trim(${d}))`
    );
    return sql`(${sql.join(parts, sql` OR `)})`;
  }

  /**
   * All non-deleted tickers for a portfolio (ingest_db), used for duplicate detection in the UI.
   */
  async getPortfolioHoldingsIdentifiers(
    portfolioId: number,
    requestingUserId: number
  ): Promise<{ ticker: string; canonical_ticker: string | null }[]> {
    this.checkPortfolioId(portfolioId);

    const ownerId = await this.getPortfolioOwnerId(portfolioId);
    const SHARED_PORTFOLIO_ID = 4;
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
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
      JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
        ON ps.stock_id = s.stock_id
      WHERE ps.portfolio_id = ${portfolioId}
        AND (ps.action IS NULL OR LOWER(ps.action) != 'delete')
    `;

    return result.rows;
  }

  /**
   * Tickers still linked to the portfolio with action = Delete (soft-deleted).
   * Used by the UI to explain that Add will restore the row (Delete → Inactive).
   */
  async getPortfolioSoftDeletedHoldingsIdentifiers(
    portfolioId: number,
    requestingUserId: number
  ): Promise<{ ticker: string; canonical_ticker: string | null }[]> {
    this.checkPortfolioId(portfolioId);

    const ownerId = await this.getPortfolioOwnerId(portfolioId);
    const SHARED_PORTFOLIO_ID = 4;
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
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
      JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
        ON ps.stock_id = s.stock_id
      WHERE ps.portfolio_id = ${portfolioId}
        AND LOWER(COALESCE(ps.action, '')) = 'delete'
    `;

    return result.rows;
  }

  /**
   * Portfolio grid: `semantic.vw_portfolio_stocks_details`. Rows are scoped by `portfolio_id` and,
   * when the caller passes a user id, by assigned markets only (`country_name_display` vs mapping), matching
   * `vw_portfolio_summary` / market assignments. Unrestricted users (`Global` or no mapping) see all
   * holdings in the portfolio.
   */
  async getPortfolioStocksDetails(
    portfolioId: number,
    _userId?: number,
    limit = 500,
    offset = 0,
    actionFilter?: string,
    includeSentimentReasons = true,
    sortBy?: string,
    sortOrder?: string,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<any> {
    this.checkPortfolioId(portfolioId);

    const uid =
      _userId != null && Number.isFinite(Number(_userId))
        ? Number(_userId)
        : NaN;
    const displayLabels = Number.isFinite(uid)
      ? await this.resolveAssignmentDisplayLabels(uid)
      : null;

    const assignedMarketFilter =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
        ? sql`AND FALSE`
        : sql`AND ${this.buildAssignedMarketDisplayClause('v', displayLabels)}`;

    // Optional watchlist filter: only show bookmarked (Active) stocks
    const watchlistFilter = actionFilter
      ? sql`AND LOWER(COALESCE(ph.action, '')) = ${actionFilter.toLowerCase()}`
      : sql``;

    const hasDetailFilters =
      (sectors?.length ?? 0) > 0 || (sentiments?.length ?? 0) > 0;
    const canPageHoldingsBeforeDetails =
      !hasDetailFilters && !sortBy;

    const fastPathAssignmentFilter =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
        ? sql`AND FALSE`
        : sql`AND ${this.buildAssignedMarketDisplayClause(
            's_ps',
            displayLabels
          )}`;

    const sectorFilter = this.buildStocksGridSectorFilterSql(sectors, 'v');
    const sentimentFilter = this.buildStocksGridSentimentFilterSql(sentiments, 'v');

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;

    const portfolioStocksDetails = await this.queryEngine.executeSql<PortfolioStocksDetails>`
      ${
        canPageHoldingsBeforeDetails
          ? sql`
      WITH scoped_portfolio_stocks AS (
        SELECT
          ps.stock_id,
          ps.quantity,
          ps.priority,
          ps.portfolio_id,
          ps.last_updated,
          ps.action
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s_ps
          ON s_ps.stock_id = ps.stock_id
         AND s_ps.is_peer = false
        WHERE ps.portfolio_id = ${portfolioId}
          AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
          ${fastPathAssignmentFilter}
      ),
      paged_holdings AS (
        SELECT ph.*
        FROM scoped_portfolio_stocks ph
        WHERE 1=1
          ${watchlistFilter}
        ORDER BY COALESCE(ph.priority, 0) DESC, ph.last_updated DESC NULLS LAST, ph.stock_id DESC
        LIMIT ${fetchLimit} OFFSET ${Number(offset)}
      )
      SELECT
        ph.portfolio_id,
        s.stock_id,
        s.ticker,
        s.canonical_ticker,
        s.company_name,
        s.sector,
        s.country_name,
        s.country_name_display,
        ph.action,
        ph.quantity,
        v.local_currency,
        v.last_price_local_curr,
        v.last_price_usd,
        v.off_market_price_local_curr,
        v.off_market_price_usd,
        ph.quantity * v.last_price_local_curr AS value_local_curr,
        ph.quantity * v.last_price_usd AS value_usd,
        v.day_price_change_local_curr,
        v.day_price_change_usd,
        v.day_price_change_pct,
        v.yfinance_closing_price,
        v.yfinance_close_price_change_pct,
        v.yfinance_close_price_change,
        v.volume,
        v.volume_30d,
        v.off_market_volume,
        v.off_market_volume_30d,
        v.sentiment_score,
        v.sentiment_label,
        v.flag_type,
        v.flag_description,
        v.price_date,
        ph.priority,
        ph.last_updated,
        v.sentiment_reasons
      FROM paged_holdings ph
      JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
        ON s.stock_id = ph.stock_id
       AND s.is_peer = false
      JOIN LATERAL (
        SELECT v.*
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
        )} v
        WHERE v.stock_id = ph.stock_id
        ORDER BY v.price_date DESC NULLS LAST
        LIMIT 1
      ) v ON true
      ORDER BY COALESCE(ph.priority, 0) DESC, ph.last_updated DESC NULLS LAST, ph.stock_id DESC
      `
          : sql`
      WITH scoped_portfolio_stocks AS (
        SELECT
          ps.stock_id,
          ps.quantity,
          ps.priority,
          ps.portfolio_id,
          ps.last_updated,
          ps.action
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s_ps
          ON s_ps.stock_id = ps.stock_id
         AND s_ps.is_peer = false
        WHERE ps.portfolio_id = ${portfolioId}
          AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
      )
      SELECT * FROM (
        SELECT
          ph.portfolio_id,
          v.stock_id,
          v.ticker,
          v.canonical_ticker,
          v.company_name,
          s.sector,
          v.country_name,
          v.country_name_display,
          ph.action,
          ph.quantity,
          v.local_currency,
          v.last_price_local_curr,
          v.last_price_usd,
          v.off_market_price_local_curr,
          v.off_market_price_usd,
          ph.quantity * v.last_price_local_curr AS value_local_curr,
          ph.quantity * v.last_price_usd AS value_usd,
          v.day_price_change_local_curr,
          v.day_price_change_usd,
          v.day_price_change_pct,
          v.yfinance_closing_price,
          v.yfinance_close_price_change_pct,
          v.yfinance_close_price_change,
          v.volume,
          v.volume_30d,
          v.off_market_volume,
          v.off_market_volume_30d,
          v.sentiment_score,
          v.sentiment_label,
          v.flag_type,
          v.flag_description,
          v.price_date,
          ph.priority,
          ph.last_updated,
          v.sentiment_reasons
        FROM scoped_portfolio_stocks ph
        JOIN LATERAL (
          SELECT v.*
          FROM ${sql.raw(
            VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
          )} v
          WHERE v.stock_id = ph.stock_id
            ${assignedMarketFilter}
            ${sectorFilter}
            ${sentimentFilter}
          ORDER BY v.price_date DESC NULLS LAST
          LIMIT 1
        ) v ON true
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
          ON s.stock_id = v.stock_id
         AND s.is_peer = false
        WHERE (ph.action IS NULL OR LOWER(ph.action) != 'delete')
          ${watchlistFilter}
      ) t
      ORDER BY ${this.buildStocksGridOrderBySql(sortBy, sortOrder)}
      LIMIT ${fetchLimit} OFFSET ${Number(offset)}
      `
      }
    `;

    const hasNextPage = portfolioStocksDetails.rows.length > requestedLimit;
    const pageRows = hasNextPage
      ? portfolioStocksDetails.rows.slice(0, requestedLimit)
      : portfolioStocksDetails.rows;

    // sentiment_reasons is now fetched inline in the main query via LEFT JOIN LATERAL
    const enrichedRows = pageRows;
    const configuredRows =
      applyYfinancePriceDataConfigToRows(enrichedRows);

    const numLimit = Number(limit);
    const numOffset = Number(offset);
    const page = Math.floor(numOffset / numLimit) + 1;
    const total = hasNextPage
      ? numOffset + configuredRows.length + 1
      : numOffset + configuredRows.length;

    const result = {
      data: configuredRows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };

    return result;
  }

  /**
   * Market stocks: read `semantic.vw_stocks_details` only (ingest/semantic path excludes `is_peer` rows, so no join to
   * `ingest_db.stocks`). DBA: index filter columns (e.g. `country_name_display`, `action`, `stock_id`) if plans show seq scans.
   */
  async getUserStocksDetails(
    userId: number,
    country?: string,
    limit = 500,
    offset = 0,
    actionFilter?: string,
    /** `false` = skip extra query to `stocks_sentiment_analysis`; view already has row sentiment. */
    includeSentimentReasons = false,
    sortBy?: string,
    sortOrder?: string,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<any> {
    /** Market grid: read `vw_stocks_details` directly (per-stock `action` / `quantity` on the view), not `portfolio_stocks`. */
    const displayLabels = await this.resolveAssignmentDisplayLabels(userId);

    const numLimit = Number(limit);
    const numOffset = Number(offset);

    const marketFilter = this.buildVwStocksDetailsMarketFilter(
      country,
      displayLabels
    );

    // Optional watchlist: filter by row `action` on the view (e.g. Active)
    const watchlistFilter = actionFilter
      ? sql`AND LOWER(COALESCE(ph.action, '')) = ${actionFilter.toLowerCase()}`
      : sql``;

    const viewWhere = sql`
        WHERE (v.action IS NULL OR LOWER(v.action) != 'delete')
          ${marketFilter}
          ${watchlistFilter}
    `;
    const sectorFilter = this.buildStocksGridSectorFilterSql(sectors);
    const sentimentFilter = this.buildStocksGridSentimentFilterSql(sentiments);

    // Avoid expensive COUNT(DISTINCT stock_id) over the full market set.
    // Fetch one extra row and infer hasNextPage from payload size.
    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;

    const userStocksDetails = await this.queryEngine
      .executeSql<PortfolioStocksDetails>`
      SELECT * FROM (
        SELECT DISTINCT ON (v.stock_id)
          0::int AS portfolio_id,
          v.*,
          (v.quantity * v.last_price_local_curr) AS value_local_curr,
          (v.quantity * v.last_price_usd) AS value_usd
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
        )} v
        ${viewWhere}
        ORDER BY v.stock_id, v.price_date DESC NULLS LAST
      ) t
      WHERE 1=1
        ${sectorFilter}
        ${sentimentFilter}
      ORDER BY ${this.buildStocksGridOrderBySql(sortBy, sortOrder)}
      LIMIT ${fetchLimit} OFFSET ${Number(offset)}
    `;

    const hasNextPage = userStocksDetails.rows.length > requestedLimit;
    const pageRows = hasNextPage
      ? userStocksDetails.rows.slice(0, requestedLimit)
      : userStocksDetails.rows;

    const enrichedRows = includeSentimentReasons
      ? await this.attachLatestSentimentReasons(pageRows)
      : pageRows;
    const configuredRows =
      applyYfinancePriceDataConfigToRows(enrichedRows);

    // Lightweight total estimate for infinite scroll:
    // - exact on last page
    // - minimal upper bound when more pages exist
    const total = hasNextPage
      ? numOffset + configuredRows.length + 1
      : numOffset + configuredRows.length;
    const page = Math.floor(numOffset / numLimit) + 1;

    const result = {
      data: configuredRows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };

    return result;
  }

  /**
   * Market grid backed by the current user's portfolios plus the shared default portfolio:
   * one row per unique stock, optionally filtered by market tab.
   */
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
    const debugContext = {
      userId,
      country: country || 'Global',
      limit,
      offset,
      actionFilter,
      includeSentimentReasons,
      sortBy,
      sortOrder,
      sectors,
      sentiments,
    };
    const displayLabels = await this.withPortfolioTiming(
      'getUserPortfolioStocksDetails',
      'resolveAssignments',
      debugContext,
      () => this.resolveAssignmentDisplayLabels(userId)
    );

    const numLimit = Number(limit);
    const numOffset = Number(offset);

    const marketFilter = this.buildVwStocksDetailsMarketFilter(
      country,
      displayLabels
    );

    const watchlistFilter = actionFilter
      ? sql`AND LOWER(COALESCE(ph.action, '')) = ${actionFilter.toLowerCase()}`
      : sql``;
    this.logPortfolioDebug(
      `[portfolio-debug] getUserPortfolioStocksDetails.scope ${this.formatPortfolioDebugContext(
        {
          ...debugContext,
          assignmentCount: displayLabels?.length ?? 'unrestricted',
        }
      )}`
    );

    const scopedHoldingsWhere = sql`
        WHERE (p.user_id = ${userId} OR p.portfolio_id = ${PortfolioService.SHARED_PORTFOLIO_ID})
          AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
    `;
    const viewWhere = sql`
        WHERE 1=1
          ${marketFilter}
    `;
    const sectorFilter = this.buildStocksGridSectorFilterSql(sectors, 'v');
    const sentimentFilter = this.buildStocksGridSentimentFilterSql(
      sentiments,
      'v'
    );

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;
    const isGlobalCountry =
      !country?.trim() || country.trim().toLowerCase() === 'global';
    const fastPathAssignmentFilter =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
        ? sql`AND FALSE`
        : sql`AND ${this.buildAssignedMarketDisplayClause(
            's_ps',
            displayLabels
          )}`;
    const fastPathCountryFilter = !isGlobalCountry
      ? sql`AND s_ps.country_name_display = ${country?.trim()}`
      : sql``;
    const hasDetailFilters =
      (sectors?.length ?? 0) > 0 || (sentiments?.length ?? 0) > 0;
    const canPageHoldingsBeforeDetails =
      !hasDetailFilters && !sortBy;

    const userPortfolioStocksDetails = await this.withPortfolioTiming(
      'getUserPortfolioStocksDetails',
      'dbQuery',
      {
        ...debugContext,
        fastPath: canPageHoldingsBeforeDetails,
      },
      () =>
        canPageHoldingsBeforeDetails
          ? this.queryEngine.executeSql<PortfolioStocksDetails>`
      WITH scoped_portfolio_stocks AS (
        SELECT
          ps.stock_id,
          MAX(ps.quantity) AS quantity,
          MAX(ps.priority) AS priority,
          MAX(ps.portfolio_id) AS portfolio_id,
          MAX(ps.last_updated) AS last_updated,
          CASE
            WHEN BOOL_OR(LOWER(COALESCE(ps.action, '')) = 'active') THEN 'Active'
            WHEN BOOL_OR(LOWER(COALESCE(ps.action, '')) = 'inactive') THEN 'Inactive'
            ELSE MAX(ps.action)
          END AS action
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)} p
          ON p.portfolio_id = ps.portfolio_id
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s_ps
          ON s_ps.stock_id = ps.stock_id
         AND s_ps.is_peer = false
        ${scopedHoldingsWhere}
          ${fastPathAssignmentFilter}
          ${fastPathCountryFilter}
        GROUP BY ps.stock_id
      ),
      paged_holdings AS (
        SELECT ph.*
        FROM scoped_portfolio_stocks ph
        WHERE (ph.action IS NULL OR LOWER(ph.action) != 'delete')
          ${watchlistFilter}
        ORDER BY COALESCE(ph.priority, 0) DESC, ph.last_updated DESC NULLS LAST, ph.stock_id DESC
        LIMIT ${fetchLimit} OFFSET ${Number(offset)}
      )
      SELECT
        ph.portfolio_id,
        s.stock_id,
        s.ticker,
        s.canonical_ticker,
        s.company_name,
        s.sector,
        s.country_name,
        s.country_name_display,
        ph.action,
        ph.quantity,
        v.local_currency,
        v.last_price_local_curr,
        v.last_price_usd,
        v.off_market_price_local_curr,
        v.off_market_price_usd,
        ph.quantity * v.last_price_local_curr AS value_local_curr,
        ph.quantity * v.last_price_usd AS value_usd,
        v.day_price_change_local_curr,
        v.day_price_change_usd,
        v.day_price_change_pct,
        v.yfinance_closing_price,
        v.yfinance_close_price_change_pct,
        v.yfinance_close_price_change,
        v.volume,
        v.volume_30d,
        v.off_market_volume,
        v.off_market_volume_30d,
        v.sentiment_score,
        v.sentiment_label,
        v.flag_type,
        v.flag_description,
        v.price_date,
        ph.priority,
        ph.last_updated,
        v.sentiment_reasons
      FROM paged_holdings ph
      JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
        ON s.stock_id = ph.stock_id
       AND s.is_peer = false
      JOIN LATERAL (
        SELECT v.*
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
        )} v
        WHERE v.stock_id = ph.stock_id
          ${marketFilter}
        ORDER BY v.price_date DESC NULLS LAST
        LIMIT 1
      ) v ON true
      ORDER BY COALESCE(ph.priority, 0) DESC, ph.last_updated DESC NULLS LAST, ph.stock_id DESC
    `
          : this.queryEngine.executeSql<PortfolioStocksDetails>`
      WITH scoped_portfolio_stocks AS (
        SELECT
          ps.stock_id,
          MAX(ps.quantity) AS quantity,
          MAX(ps.priority) AS priority,
          MAX(ps.portfolio_id) AS portfolio_id,
          MAX(ps.last_updated) AS last_updated,
          CASE
            WHEN BOOL_OR(LOWER(COALESCE(ps.action, '')) = 'active') THEN 'Active'
            WHEN BOOL_OR(LOWER(COALESCE(ps.action, '')) = 'inactive') THEN 'Inactive'
            ELSE MAX(ps.action)
          END AS action
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)} p
          ON p.portfolio_id = ps.portfolio_id
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s_ps
          ON s_ps.stock_id = ps.stock_id
         AND s_ps.is_peer = false
        ${scopedHoldingsWhere}
        GROUP BY ps.stock_id
      )
      SELECT * FROM (
        SELECT
          ph.portfolio_id,
          v.stock_id,
          v.ticker,
          v.canonical_ticker,
          v.company_name,
          s.sector,
          v.country_name,
          v.country_name_display,
          ph.action,
          ph.quantity,
          v.local_currency,
          v.last_price_local_curr,
          v.last_price_usd,
          v.off_market_price_local_curr,
          v.off_market_price_usd,
          ph.quantity * v.last_price_local_curr AS value_local_curr,
          ph.quantity * v.last_price_usd AS value_usd,
          v.day_price_change_local_curr,
          v.day_price_change_usd,
          v.day_price_change_pct,
          v.yfinance_closing_price,
          v.yfinance_close_price_change_pct,
          v.yfinance_close_price_change,
          v.volume,
          v.volume_30d,
          v.off_market_volume,
          v.off_market_volume_30d,
          v.sentiment_score,
          v.sentiment_label,
          v.flag_type,
          v.flag_description,
          v.price_date,
          ph.priority,
          ph.last_updated,
          v.sentiment_reasons
        FROM scoped_portfolio_stocks ph
        JOIN LATERAL (
          SELECT v.*
          FROM ${sql.raw(
            VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
          )} v
          ${viewWhere}
            AND v.stock_id = ph.stock_id
            ${sectorFilter}
            ${sentimentFilter}
          ORDER BY v.price_date DESC NULLS LAST
          LIMIT 1
        ) v ON true
        JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
          ON s.stock_id = v.stock_id
         AND s.is_peer = false
        WHERE (ph.action IS NULL OR LOWER(ph.action) != 'delete')
          ${watchlistFilter}
      ) t
      ORDER BY ${this.buildStocksGridOrderBySql(sortBy, sortOrder)}
      LIMIT ${fetchLimit} OFFSET ${Number(offset)}
    `
    );

    const hasNextPage =
      userPortfolioStocksDetails.rows.length > requestedLimit;
    const pageRows = hasNextPage
      ? userPortfolioStocksDetails.rows.slice(0, requestedLimit)
      : userPortfolioStocksDetails.rows;

    // sentiment_reasons is now fetched inline in the main query via LEFT JOIN LATERAL
    const enrichedRows = pageRows;
    const configuredRows =
      applyYfinancePriceDataConfigToRows(enrichedRows);

    const total = hasNextPage
      ? numOffset + configuredRows.length + 1
      : numOffset + configuredRows.length;
    const page = Math.floor(numOffset / numLimit) + 1;

    const result = {
      data: configuredRows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
    this.logPortfolioDebug(
      `[portfolio-debug] getUserPortfolioStocksDetails.result ${this.formatPortfolioDebugContext(
        {
          ...debugContext,
          fetchedRows: userPortfolioStocksDetails.rows.length,
          returnedRows: configuredRows.length,
          hasNextPage,
        }
      )}`
    );

    return result;
  }

  async getPortfolioSummary(
    portfolioId: number,
    userId?: number
  ): Promise<PortfolioSummary[]> {
    this.checkPortfolioId(portfolioId);

    const numUserId = userId != null ? Number(userId) : NaN;
    const userScopeClause = Number.isFinite(numUserId)
      ? sql`AND p.user_id = ${numUserId}`
      : sql``;

    // Pre-aggregated in semantic.vw_portfolio_summary (per user_id + portfolio_id when DS exposes user_id).
    const portfolioSummary = await this.queryEngine
      .executeSql<PortfolioSummary>`
      SELECT
        p.user_id,
        p.portfolio_id,
        p.portfolio_name,
        COALESCE(p.total_value_local_curr, 0) AS total_value_local_curr,
        COALESCE(p.total_value_usd, 0) AS total_value_usd,
        COALESCE(p.daily_profit_loss_local_curr, 0) AS daily_profit_loss_local_curr,
        COALESCE(p.daily_profit_loss_usd, 0) AS daily_profit_loss_usd,
        COALESCE(p.total_return_pct, 0) AS total_return_pct,
        COALESCE(p.sentiment_index, 0) AS sentiment_index,
        COALESCE(p.holdings, 0)::int AS holdings,
        COALESCE(p.sector_count, 0)::int AS sector_count
      FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_SUMMARY
      )} p
      WHERE p.portfolio_id = ${portfolioId}
      ${userScopeClause}
      LIMIT 1
    `;

    const mRow = portfolioSummary.rows[0];
    if (!mRow) {
      const empty: PortfolioSummary = {
        ...(Number.isFinite(numUserId) ? { user_id: numUserId } : {}),
        portfolio_id: portfolioId,
        portfolio_name: '',
        total_value_local_curr: 0,
        total_value_usd: 0,
        daily_profit_loss_local_curr: 0,
        daily_profit_loss_usd: 0,
        total_return_pct: 0,
        sentiment_index: 0,
        holdings: 0,
        sector_count: 0,
      } as PortfolioSummary;
      const result = [empty];
      return result;
    }

    const result = [mRow];
    return result;
  }

  async getMarketSummary(
    countryName: string,
    userId?: number
  ): Promise<MarketSummary[]> {
    const cn = (countryName || '').trim();
    if (!cn) {
      throw new BadRequestException('Country name is required');
    }

    const numUserId = userId != null ? Number(userId) : NaN;
    if (!Number.isFinite(numUserId)) {
      return [];
    }

    const isGlobal = cn.toLowerCase() === 'global';
    const displayLabel = isGlobal ? 'Global' : cn;
    const debugContext = {
      userId: numUserId,
      country: countryName,
      isGlobal,
    };

    // One query: scoped by logged-in user (JWT) and selected market. UI already limits markets via user mappings.
    // Tabs pass country_name_display (e.g. "Australia"); vw_marketwise_summary.market is canonical (e.g. "AUSTRALIA").
    const marketKeyWhere = isGlobal
      ? sql`upper(trim(m.market)) = 'GLOBAL'`
      : sql`upper(trim(m.market)) = upper(trim(${cn}))`;

    // Holdings, sector_count, return %, sentiment: use semantic.vw_marketwise_summary only
    // (no aggregate over vw_stocks_details; grid and summary stay aligned with DB semantics)
    const marketQueryResults = await this.withPortfolioTiming(
      'getMarketSummary',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<MarketSummary>`
      SELECT
        CASE
          WHEN upper(trim(m.market)) = 'GLOBAL' THEN 'Global'
          ELSE m.market
        END AS country_name,
        CASE
          WHEN upper(trim(m.market)) = 'GLOBAL' THEN 'Global'
          ELSE m.market
        END AS market_display,
        COALESCE(m.total_value_local_curr, 0) AS total_value_local_curr,
        COALESCE(m.total_value_usd, 0) AS total_value_usd,
        COALESCE(m.daily_profit_loss_local_curr, 0) AS daily_profit_loss_local_curr,
        COALESCE(m.daily_profit_loss_usd, 0) AS daily_profit_loss_usd,
        COALESCE(m.total_return_pct, 0) AS total_return_pct,
        COALESCE(m.sentiment_index, 0) AS sentiment_index,
        COALESCE(m.holdings, 0)::int AS holdings,
        COALESCE(m.sector_count, 0)::int AS sector_count
      FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_MARKETWISE_SUMMARY
      )} m
      WHERE m.user_id = ${numUserId}
        AND ${marketKeyWhere}
      LIMIT 1
    `
    );

    const mRow = marketQueryResults.rows[0];
    if (!mRow) {
      const zeroPlaceholderSummary: MarketSummary = {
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
      } as MarketSummary;
      return [zeroPlaceholderSummary];
    }

    const finalMarketData: MarketSummary[] = [mRow];

    return finalMarketData;
  }

  /**
   * Non-admins may only load market AI for assigned regions (display labels).
   * Global is reserved for admins (aligned with user market assignment rules).
   */
  private async assertUserCanAccessMarketAiAnalysis(
    userId: number,
    marketName: string,
    userRole: string | null
  ): Promise<void> {
    const role = (userRole ?? '').trim().toLowerCase();
    if (role === 'admin') {
      return;
    }

    const requested = (marketName || '').trim();
    if (!requested) {
      throw new BadRequestException('Market name is required');
    }
    if (requested.toLowerCase() === 'global') {
      throw new ForbiddenException(
        'Global market analysis is not available for your account.'
      );
    }

    const labels = await this.resolveAssignmentDisplayLabels(userId);
    if (!labels || labels.length === 0) {
      throw new ForbiddenException(
        'You do not have access to market analysis for this region.'
      );
    }

    const norm = (s: string) => s.trim().toLowerCase();
    const rq = norm(requested);
    const ok = labels.some((l) => norm(l) === rq);
    if (!ok) {
      throw new ForbiddenException(
        'You do not have access to market analysis for this region.'
      );
    }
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

    await this.assertUserCanAccessMarketAiAnalysis(
      userId,
      marketName,
      userRole
    );

    const rawName = (marketName || '').trim();
    const isGlobalRequest = rawName.toLowerCase() === 'global';
    const view = sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_MARKET_AI_ANALYSIS
    );

    // Analysis is keyed by market + category in the view; pool by market_name (not user_id).
    // Admin + Global tab: one latest row per (market_name, analysis_category) across all markets.
    // Single market: same dedupe for that market only.
    if (isGlobalRequest && isAdmin) {
      const marketAiAnalysis = await this.queryEngine
        .executeSql<MarketAiAnalysis>`
        SELECT DISTINCT ON (market_name, analysis_category)
          user_id,
          market_id,
          market_name,
          analysis_category,
          analysis_text,
          created_at
        FROM ${view}
        WHERE COALESCE(TRIM(market_name), '') <> ''
        ORDER BY market_name ASC, analysis_category ASC, created_at DESC
      `;
      return marketAiAnalysis.rows;
    }

    const targetMarket = isGlobalRequest ? 'GLOBAL' : rawName;

    const marketAiAnalysis = await this.queryEngine
      .executeSql<MarketAiAnalysis>`
      SELECT DISTINCT ON (market_name, analysis_category)
        user_id,
        market_id,
        market_name,
        analysis_category,
        analysis_text,
        created_at
      FROM ${view}
      WHERE market_name ILIKE ${targetMarket}
      ORDER BY market_name ASC, analysis_category ASC, created_at DESC
    `;

    return marketAiAnalysis.rows;
  }

  async getPortfolioStocksEvents(
    portfolioId: number
  ): Promise<PortfolioStocksEvents[]> {
    this.checkPortfolioId(portfolioId);

    const portfolioStocksEvents = await this.queryEngine
      .executeSql<PortfolioStocksEvents>`
        SELECT * 
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_EVENTS
        )}
        WHERE portfolio_id = ${portfolioId}
      `;

    const result = portfolioStocksEvents.rows;
    return result;
  }

  async getPortfolioAiAnalysis(
    portfolioId: number
  ): Promise<PortfolioAiAnalysis[]> {
    this.checkPortfolioId(portfolioId);

    const portfolioAiAnalysis = await this.queryEngine
      .executeSql<PortfolioAiAnalysis>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_AI_ANALYSIS
    )} WHERE portfolio_id = ${portfolioId}`;

    const result = portfolioAiAnalysis.rows;
    return result;
  }

  async getStocksMetricsDetails(
    stockId: number
  ): Promise<StockMetricsDetails[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const stocksMetricsDetails = await this.queryEngine
      .executeSql<StockMetricsDetails>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_METRICS_DETAILS
    )} WHERE stock_id = ${stockId}`;

    return stocksMetricsDetails.rows;
  }

  async getIndustryAverageMetricValues(
    sector: string
  ): Promise<IndustryAverageMetricValues[]> {
    if (!sector) {
      throw new BadRequestException('Sector is required');
    }

    const industryAverageMetrics = await this.queryEngine
      .executeSql<IndustryAverageMetricValues>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_INDUSTRY_AVERAGE_METRIC_VALUES
    )} WHERE sector = ${sector}`;

    return industryAverageMetrics.rows;
  }

  async getStockFlags(stockId: number): Promise<PortfolioStockFlag[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const stockFlags = await this.queryEngine.executeSql<PortfolioStockFlag>`
      SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FLAGS
      )}
      WHERE stock_id = ${stockId}
    `;

    return stockFlags.rows;
  }

  async updatePortfolioStockQuantity(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockQuantityRequest,
    requestingUserId: number,
    role?: string
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    this.validateUpdateRequest(portfolioId, stockId, updateRequest);
    await this.assertPortfolioWriteAllowed(portfolioId, requestingUserId, role);

    const existing = await this.getExistingPortfolioStockForGlobalUpdate(
      portfolioId,
      stockId
    );

    try {
      const result = await this.doUpdatePortfolioStockQuantityByStockIdGlobally(
        stockId,
        updateRequest.quantity,
        portfolioId,
        requestingUserId
      );
      return result;
    } catch (error: unknown) {
      return this.handleUpdateError(error, existing, updateRequest.quantity);
    }
  }

  async updatePortfolioStockAction(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockActionRequest,
    requestingUserId: number,
    role?: string
  ): Promise<UpdatePortfolioStockActionResponse> {
    this.checkPortfolioId(portfolioId);
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }
    if (!updateRequest.action) {
      throw new BadRequestException('Action is required');
    }

    await this.assertPortfolioWriteAllowed(portfolioId, requestingUserId, role);

    let actionedBy: string | null = null;
    let userEmail = '';
    if (updateRequest.action === 'Delete') {
      const userInfo = await this.supportMailService.getLoggedUserInfo(
        requestingUserId
      );
      actionedBy = userInfo.fullName;
      userEmail = userInfo.email;
    }

    const updateResult = await this.queryEngine
      .executeSql<UpdatePortfolioStockActionResponse>`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
      SET 
        action = ${updateRequest.action},
        actioned_by = ${actionedBy},
        last_updated = CURRENT_TIMESTAMP
      WHERE portfolio_id = ${portfolioId}
        AND stock_id = ${stockId}
      RETURNING 
        portfolio_stock_id,
        portfolio_id,
        stock_id,
        action,
        last_updated
    `;

    if (updateResult.rows.length === 0) {
      throw new BadRequestException(
        `Portfolio stock with portfolio_id ${portfolioId} and stock_id ${stockId} not found`
      );
    }

    if (updateRequest.action === 'Delete') {
      await this.supportMailService.notifyStockDeletion(
        stockId,
        actionedBy || 'Unknown User',
        userEmail
      );
    }

    return updateResult.rows[0];
  }

  async updatePortfolioStockPriority(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockPriorityRequest,
    requestingUserId: number,
    role?: string
  ): Promise<UpdatePortfolioStockPriorityResponse> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }
    if (updateRequest.priority === undefined) {
      throw new BadRequestException('Priority is required');
    }

    await this.assertPortfolioWriteAllowed(portfolioId, requestingUserId, role);

    const updateResult = await this.queryEngine
      .executeSql<UpdatePortfolioStockPriorityResponse>`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
      SET
        priority = ${updateRequest.priority},
        last_updated = CURRENT_TIMESTAMP
      WHERE ps.stock_id = ${stockId}
        AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
      RETURNING
        ps.portfolio_stock_id,
        ps.portfolio_id,
        ps.stock_id,
        ps.priority,
        ps.last_updated
    `;

    if (updateResult.rows.length === 0) {
      throw new BadRequestException(
        `No active holdings found for stock_id ${stockId}`
      );
    }

    // Priority now behaves like quantity: stock-level sync across all portfolios.
    const preferred = updateResult.rows.find(
      (r) => r.portfolio_id === portfolioId
    );
    return (preferred ??
      updateResult.rows[0]) as UpdatePortfolioStockPriorityResponse;
  }

  async updateUserStockPriorityGlobal(
    userId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockPriorityRequest
  ): Promise<{ success: boolean; count: number }> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }
    if (updateRequest.priority === undefined) {
      throw new BadRequestException('Priority is required');
    }

    const updateResult = await this.queryEngine.executeSql`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
      SET
        priority = ${updateRequest.priority},
        last_updated = CURRENT_TIMESTAMP
      WHERE ps.stock_id = ${stockId}
        AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
    `;

    return { success: true, count: updateResult.rowCount ?? 0 };
  }

  async updateUserStockActionGlobal(
    userId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockActionRequest
  ): Promise<{ success: boolean; count: number }> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }
    if (!updateRequest.action) {
      throw new BadRequestException('Action is required');
    }

    let actionedBy: string | null = null;
    let userEmail = '';
    if (updateRequest.action === 'Delete') {
      const userInfo = await this.supportMailService.getLoggedUserInfo(userId);
      actionedBy = userInfo.fullName;
      userEmail = userInfo.email;
    }

    return this.database.transaction(async (tx) => {
      // 1. Get all user portfolios
      const portfoliosResult = await tx.execute<{ portfolio_id: number }>(sql`
        SELECT portfolio_id 
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
        WHERE user_id = ${userId} OR portfolio_id = 4
      `);

      const portfolioIds = portfoliosResult.rows.map((r) => r.portfolio_id);
      if (portfolioIds.length === 0) {
        throw new BadRequestException('User has no portfolios');
      }

      // 2. Update existing entries
      const updateResult = await tx.execute(sql`
        UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
        SET 
          action = ${updateRequest.action},
          actioned_by = ${actionedBy},
          last_updated = CURRENT_TIMESTAMP
        WHERE portfolio_id IN (${sql.join(
          portfolioIds.map((id) => sql`${id}`),
          sql`, `
        )})
          AND stock_id = ${stockId}
      `);

      // 3. If action is 'Active' (Bookmark) and stock wasn't in any portfolio, add it to the first one
      if (updateRequest.action === 'Active' && updateResult.rowCount === 0) {
        const stockResult = await tx.execute<{
          ticker: string;
          currency_code: string;
          country_name: string;
        }>(sql`
          SELECT ticker, currency_code, country_name 
          FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)}
          WHERE stock_id = ${stockId}
        `);

        if (stockResult.rows.length > 0) {
          const stock = stockResult.rows[0];
          const primaryPortfolioId = portfolioIds[0];
          await tx.execute(sql`
            INSERT INTO ${sql.raw(
              TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
            )}
            (portfolio_id, stock_id, quantity, avg_buy_price, currency_code, country_name, action, last_updated)
            VALUES (${primaryPortfolioId}, ${stockId}, 0, 0, ${
            stock.currency_code
          }, ${stock.country_name}, 'Active', NOW())
          `);
          return { success: true, count: 1 };
        }
      }

      if (
        updateRequest.action === 'Delete' &&
        (updateResult.rowCount ?? 0) > 0
      ) {
        await this.supportMailService.notifyStockDeletion(
          stockId,
          actionedBy || 'Unknown User',
          userEmail
        );
      }

      return { success: true, count: updateResult.rowCount ?? 0 };
    });
  }

  async deleteStockSystemWide(
    stockId: number
  ): Promise<{ success: boolean; count: number }> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    return await this.database.transaction(async (tx) => {
      // 1. Manually clean up dependent records to avoid Foreign Key constraint violations
      // The ingest_db schema tables that reference stock_id

      // Delete from alerts
      await tx.execute(sql`
        DELETE FROM ${sql.raw('ingest_db.alerts')}
        WHERE stock_id = ${stockId}
      `);

      // Delete from news
      await tx.execute(sql`
        DELETE FROM ${sql.raw('ingest_db.news')}
        WHERE stock_id = ${stockId}
      `);

      // Delete from upcoming_earnings
      await tx.execute(sql`
        DELETE FROM ${sql.raw('ingest_db.upcoming_earnings')}
        WHERE stock_id = ${stockId}
      `);

      // Delete from price data
      await tx.execute(sql`
        DELETE FROM ${sql.raw('ingest_db.stock_price_data')}
        WHERE stock_id = ${stockId}
      `);

      // Delete from portfolio_stocks
      await tx.execute(sql`
        DELETE FROM ${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
        )}
        WHERE stock_id = ${stockId}
      `);

      // 2. Finally, delete the master stock record
      const deleteResult = await tx.execute(sql`
        DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)}
        WHERE stock_id = ${stockId}
      `);

      return { success: true, count: deleteResult.rowCount ?? 0 };
    });
  }

  async updateStockActionSystemWide(
    stockId: number,
    updateRequest: UpdatePortfolioStockActionRequest,
    requestingUserId: number
  ): Promise<{ success: boolean; count: number }> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }
    if (!updateRequest.action) {
      throw new BadRequestException('Action is required');
    }

    let actionedBy: string | null = null;
    let userEmail = '';
    if (updateRequest.action === 'Delete') {
      const userInfo = await this.supportMailService.getLoggedUserInfo(
        requestingUserId
      );
      actionedBy = userInfo.fullName;
      userEmail = userInfo.email;
    }

    const updateResult = await this.queryEngine.executeSql`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
      SET 
        action = ${updateRequest.action},
        actioned_by = ${actionedBy},
        last_updated = CURRENT_TIMESTAMP
      WHERE stock_id = ${stockId}
    `;

    if (updateRequest.action === 'Delete' && (updateResult.rowCount ?? 0) > 0) {
      await this.supportMailService.notifyStockDeletion(
        stockId,
        actionedBy || 'Unknown User',
        userEmail
      );
    }

    return { success: true, count: updateResult.rowCount ?? 0 };
  }

  private validateUpdateRequest(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockQuantityRequest
  ): void {
    this.checkPortfolioId(portfolioId);

    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    if (
      updateRequest.quantity === null ||
      updateRequest.quantity === undefined
    ) {
      throw new BadRequestException('Quantity is required');
    }

    if (updateRequest.quantity < 0) {
      throw new BadRequestException('Quantity cannot be negative');
    }
  }

  private async getExistingPortfolioStock(
    portfolioId: number,
    stockId: number
  ): Promise<{
    portfolio_id: number;
    stock_id: number;
    avg_buy_price: number;
    currency_code: string;
  }> {
    const existingRow = await this.queryEngine.executeSql<{
      portfolio_stock_id: number;
      portfolio_id: number;
      stock_id: number;
      quantity: number;
      avg_buy_price: number;
      currency_code: string;
      last_updated: string;
    }>`
      SELECT 
        portfolio_stock_id,
        portfolio_id,
        stock_id,
        quantity,
        avg_buy_price,
        currency_code,
        last_updated
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
      WHERE portfolio_id = ${portfolioId}
        AND stock_id = ${stockId}
      ORDER BY last_updated DESC
      LIMIT 1
    `;

    if (existingRow.rows.length === 0) {
      throw new BadRequestException(
        `Portfolio stock with portfolio_id ${portfolioId} and stock_id ${stockId} not found`
      );
    }

    const existing = existingRow.rows[0];
    return {
      portfolio_id: existing.portfolio_id,
      stock_id: existing.stock_id,
      avg_buy_price: existing.avg_buy_price,
      currency_code: existing.currency_code,
    };
  }

  private async getExistingPortfolioStockForGlobalUpdate(
    preferredPortfolioId: number,
    stockId: number
  ): Promise<{
    portfolio_id: number;
    stock_id: number;
    avg_buy_price: number;
    currency_code: string;
  }> {
    try {
      return await this.getExistingPortfolioStock(
        preferredPortfolioId,
        stockId
      );
    } catch {
      const anyActiveRow = await this.queryEngine.executeSql<{
        portfolio_id: number;
        stock_id: number;
        avg_buy_price: number;
        currency_code: string;
      }>`
        SELECT
          portfolio_id,
          stock_id,
          avg_buy_price,
          currency_code
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
        WHERE stock_id = ${stockId}
          AND (action IS NULL OR LOWER(COALESCE(action, '')) != 'delete')
        ORDER BY last_updated DESC
        LIMIT 1
      `;

      if (!anyActiveRow.rows.length) {
        throw new BadRequestException(
          `No active holdings found for stock_id ${stockId}`
        );
      }

      const row = anyActiveRow.rows[0];
      return {
        portfolio_id: row.portfolio_id,
        stock_id: row.stock_id,
        avg_buy_price: row.avg_buy_price,
        currency_code: row.currency_code,
      };
    }
  }

  private async doUpdatePortfolioStock(
    existing: {
      portfolio_id: number;
      stock_id: number;
      avg_buy_price: number;
      currency_code: string;
    },
    quantity: number
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    const updateResult = await this.queryEngine
      .executeSql<UpdatePortfolioStockQuantityResponse>`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
      SET 
        quantity = ${quantity},
        last_updated = CURRENT_TIMESTAMP
      WHERE portfolio_id = ${existing.portfolio_id}
        AND stock_id = ${existing.stock_id}
      RETURNING 
        portfolio_stock_id,
        portfolio_id,
        stock_id,
        quantity,
        last_updated
    `;

    return updateResult.rows[0];
  }

  /**
   * Sets the same quantity on every non-deleted `portfolio_stocks` row for this `stock_id`
   * (all portfolios / all users). Caller must still pass a valid (portfolioId, stockId) pair
   * for validation and API shape.
   */
  private async doUpdatePortfolioStockQuantityByStockIdGlobally(
    stockId: number,
    quantity: number,
    preferredPortfolioIdForResponse: number,
    requestingUserId: number
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    const updateResult = await this.queryEngine
      .executeSql<UpdatePortfolioStockQuantityResponse>`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
      SET 
        quantity = ${quantity},
        last_updated = CURRENT_TIMESTAMP
      WHERE ps.stock_id = ${stockId}
        AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
      RETURNING 
        ps.portfolio_stock_id,
        ps.portfolio_id,
        ps.stock_id,
        ps.quantity,
        ps.last_updated
    `;

    if (!updateResult.rows.length) {
      throw new BadRequestException(
        `No active holdings found for stock_id ${stockId}`
      );
    }

    this.logger.warn(
      `portfolio_stocks: quantity=${quantity} applied to stock_id=${stockId} for ${updateResult.rows.length} row(s); requestedByUserId=${requestingUserId}`
    );

    const preferred = updateResult.rows.find(
      (r) => r.portfolio_id === preferredPortfolioIdForResponse
    );
    return (preferred ??
      updateResult.rows[0]) as UpdatePortfolioStockQuantityResponse;
  }

  private async handleUpdateError(
    error: unknown,
    existing: {
      portfolio_id: number;
      stock_id: number;
      avg_buy_price: number;
      currency_code: string;
    },
    quantity: number
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    this.logger.error('Error updating portfolio stock quantity:', error);

    if (
      error instanceof BadRequestException ||
      error instanceof ForbiddenException
    ) {
      throw error;
    }

    const dbError = this.extractDatabaseError(error);

    if (dbError) {
      if (dbError.code === '42501') {
        throw new InternalServerErrorException(
          'Database permission denied. Please grant INSERT permission on ingest_db.portfolio_stocks table to the database user.'
        );
      }

      if (dbError.code === '23505') {
        return this.handleSequenceSyncError(existing, quantity, dbError);
      }

      throw new InternalServerErrorException(
        `Database error: ${
          dbError.message || 'Unknown database error'
        } (Code: ${dbError.code})`
      );
    }

    if (this.isDrizzleError(error)) {
      throw new InternalServerErrorException(
        `Failed to update portfolio stock quantity: ${error.message}`
      );
    }

    throw new InternalServerErrorException(
      'An unexpected error occurred while updating portfolio stock quantity'
    );
  }

  private extractDatabaseError(
    error: unknown
  ): { code?: string; message?: string; detail?: string } | null {
    if (
      error &&
      typeof error === 'object' &&
      'cause' in error &&
      error.cause &&
      typeof error.cause === 'object' &&
      'code' in error.cause
    ) {
      return error.cause as {
        code?: string;
        message?: string;
        detail?: string;
      };
    }
    return null;
  }

  private isDrizzleError(error: unknown): error is { message: string } {
    return (
      error !== null &&
      typeof error === 'object' &&
      'message' in error &&
      typeof error.message === 'string'
    );
  }

  private async handlePortfolioSequenceSyncError(
    userId: number,
    name: string,
    requestedBy: string,
    tickers: string[],
    dbError: any
  ): Promise<any> {
    this.logger.warn(
      'Portfolio ID sequence is out of sync. Attempting to fix automatically...'
    );

    try {
      await this.syncPortfolioSequence();
      this.logger.log('Sequence fixed successfully. Retrying create...');

      return await this.createPortfolio(userId, name, requestedBy, tickers);
    } catch (retryError: unknown) {
      this.logger.error(
        'Failed to fix sequence and retry creation:',

        retryError
      );
      throw new InternalServerErrorException(
        `Failed to create portfolio after sequence sync: ${
          dbError.message || 'Unknown error'
        }`
      );
    }
  }

  private async syncPortfolioSequence(): Promise<void> {
    const sequenceName = `${SCHEMA_NAMES.INGEST_DB}.portfolio_portfolio_id_seq`;
    const tableName = TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO;

    await this.queryEngine.executeSql`
      SELECT setval(
        '${sql.raw(sequenceName)}',
        (SELECT COALESCE(MAX(portfolio_id), 0) + 1 FROM ${sql.raw(tableName)}),
        false
      )
    `;
  }

  private async handleSequenceSyncError(
    existing: {
      portfolio_id: number;
      stock_id: number;
      avg_buy_price: number;
      currency_code: string;
    },
    quantity: number,
    dbError: { code?: string; message?: string; detail?: string }
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    this.logger.warn(
      'Portfolio stock ID sequence is out of sync. Attempting to fix automatically...'
    );

    try {
      await this.syncPortfolioStockSequence();
      this.logger.log('Sequence fixed successfully. Retrying insert...');

      return await this.doUpdatePortfolioStock(existing, quantity);
    } catch (retryError: unknown) {
      this.logger.error('Failed to fix sequence and retry:', retryError);
      throw new InternalServerErrorException(
        `Duplicate key error: ${
          dbError.detail ||
          dbError.message ||
          'The portfolio_stock_id sequence may be out of sync.'
        }`
      );
    }
  }

  private async syncPortfolioStockSequence(): Promise<void> {
    const sequenceName = `${SCHEMA_NAMES.INGEST_DB}.portfolio_stocks_portfolio_stock_id_seq`;
    const tableName = TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS;

    await this.queryEngine.executeSql`
      SELECT setval(
        '${sql.raw(sequenceName)}',
        (SELECT COALESCE(MAX(portfolio_stock_id), 0) + 1 FROM ${sql.raw(
          tableName
        )}),
        false
      )
    `;
  }

  async getTickerSearch(
    query = '',
    limit = 400,
    offset = 0
  ): Promise<TickerSearch[]> {
    const searchUrl = this.configService.get<string>('SEARCH_STOCK_URL');
    if (!searchUrl) {
      this.logger.error('SEARCH_STOCK_URL not configured');
      return [];
    }

    try {
      const response = await axios.get(`${searchUrl}/search`, {
        params: { q: query },
      });

      const data = response.data || [];
      return data.map((item: any) => ({
        // Prefer UUID id; fall back for legacy search payloads
        id:
          item.id != null
            ? String(item.id)
            : item.catalog_id != null
            ? String(item.catalog_id)
            : null,
        symbol: item.symbol,
        company_name: item.company_name || item['company name'],
        exchange_code: item.exchange_code || item['exchange code'],
        currency: item.currency,
        country: item.country,
        fmp_available: item.fmp_available,
        data_source: item.data_source,
        canonical_symbol: item.canonical_symbol,
        base_symbol: item.base_symbol,
        market_code: item.market_code,
        country_code: item.country_code,
        country_name_display: item.country_name_display || item.country_name,
        provider_name: item.provider_name,
        provider_symbol: item.provider_symbol,
        provider_exchange_code: item.provider_exchange_code,
        stock_id: item.stock_id,
        is_primary_resolution: item.is_primary_resolution,
        is_active: item.is_active,
        alias_type: item.alias_type,
        is_ambiguous: item.is_ambiguous,
        canonical_ticker: item.canonical_ticker,
        catalog_id: item.catalog_id,
        ticker: item.ticker,
        provider_ticker: item.provider_ticker,
        country_name: item.country_name,
      }));
    } catch (error: any) {
      this.logger.error(
        `Error fetching ticker search: ${error?.message || error}`
      );
      return [];
    }
  }

  async triggerExternalIngestion(
    tickers: string[] | undefined,
    requestedBy: string,
    portfolioId?: number,
    catalogIds?: string[],
    canonicalTickers?: string[]
  ): Promise<IngestionTriggerResponse> {
    const addingStocksUrl = this.configService.get<string>('ADDING_STOCKS_URL');
    const apiKey = this.configService.get<string>(
      'ADDING_STOCKS_API_SECRET_KEY'
    );
    if (!addingStocksUrl) {
      throw new InternalServerErrorException(
        'ADDING_STOCKS_URL not configured'
      );
    }

    try {
      const payload = {
        portfolio_id: portfolioId,
        requested_by: requestedBy,
        catalog_ids:
          catalogIds && catalogIds.length > 0 ? catalogIds : undefined,
        // Optional fallback fields for broader compatibility
        tickers: tickers && tickers.length > 0 ? tickers : undefined,
        canonical_tickers:
          canonicalTickers && canonicalTickers.length > 0
            ? canonicalTickers
            : undefined,
      };
      this.logger.log(
        `Triggering external ingestion at ${addingStocksUrl}/stocks/add with payload: ${JSON.stringify(
          payload
        )}`
      );

      const response = await axios.post<IngestionTriggerResponse>(
        `${addingStocksUrl}/stocks/add`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      this.logger.error(
        `Error triggering external ingestion: ${error?.message || error}`
      );
      throw new InternalServerErrorException(
        `Failed to trigger stock ingestion: ${
          error?.response?.data?.message || error.message
        }`
      );
    }
  }

  async getExternalIngestionStatus(
    jobId: number
  ): Promise<IngestionStatusResponse> {
    const addingStocksUrl = this.configService.get<string>('ADDING_STOCKS_URL');
    const apiKey = this.configService.get<string>(
      'ADDING_STOCKS_API_SECRET_KEY'
    );
    if (!addingStocksUrl) {
      throw new InternalServerErrorException(
        'ADDING_STOCKS_URL not configured'
      );
    }

    try {
      const response = await axios.get<IngestionStatusResponse>(
        `${addingStocksUrl}/stocks/status/${jobId}`,
        {
          headers: {
            'x-api-key': apiKey,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      this.logger.error(
        `Error fetching ingestion status for job ${jobId}: ${
          error?.message || error
        }`
      );
      throw new InternalServerErrorException(
        `Failed to fetch ingestion status: ${
          error?.response?.data?.message || error.message
        }`
      );
    }
  }

  private isCoreIngestionComplete(job: StockIngestionJobProgress): boolean {
    const coreStatus = (job.core_status || '').trim().toLowerCase();
    const overallStatus = (job.overall_status || '').trim().toLowerCase();
    const completeStatuses = new Set([
      'complete',
      'completed',
      'success',
      'succeeded',
      'done',
    ]);

    return (
      completeStatuses.has(coreStatus) ||
      (job.is_terminal && completeStatuses.has(overallStatus))
    );
  }

  private isCoreIngestionFailed(job: StockIngestionJobProgress): boolean {
    const coreStatus = (job.core_status || '').trim().toLowerCase();
    const overallStatus = (job.overall_status || '').trim().toLowerCase();
    const failedStatuses = new Set(['fail', 'failed', 'failure', 'error']);

    return (
      failedStatuses.has(coreStatus) ||
      (job.is_terminal && failedStatuses.has(overallStatus))
    );
  }

  private getIngestionJobIdentifiers(job: StockIngestionJobProgress): string[] {
    return [
      ...(job.requested_tickers || []),
      ...(job.canonical_tickers || []),
      ...(job.original_input_tickers || []),
      ...(job.execution_tickers || []),
    ]
      .map((ticker) => this.normalizePortfolioSymbol(ticker))
      .filter(Boolean)
      .filter((ticker, index, all) => all.indexOf(ticker) === index);
  }

  private async getNewStockAuditRowsForIdentifiers(
    identifiers: string[]
  ): Promise<
    {
      stockId: number | null;
      requestedTicker: string | null;
      ticker: string | null;
      canonicalTicker: string | null;
      companyName: string | null;
    }[]
  > {
    const uniqueIdentifiers = [...new Set(identifiers.filter(Boolean))];
    if (uniqueIdentifiers.length === 0) return [];

    const result = await this.queryEngine.executeSql<{
      stock_id: number;
      ticker: string | null;
      canonical_ticker: string | null;
      company_name: string | null;
    }>`
      SELECT DISTINCT ON (s.stock_id)
        s.stock_id,
        s.ticker,
        s.canonical_ticker,
        det.company_name
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
      LEFT JOIN ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
      )} det
        ON det.stock_id = s.stock_id
      WHERE UPPER(TRIM(COALESCE(s.ticker, ''))) IN (${sql.join(
        uniqueIdentifiers.map((ticker) => sql`${ticker}`),
        sql`, `
      )})
        OR UPPER(TRIM(COALESCE(s.canonical_ticker, ''))) IN (${sql.join(
          uniqueIdentifiers.map((ticker) => sql`${ticker}`),
          sql`, `
        )})
      ORDER BY s.stock_id, det.price_date DESC NULLS LAST
    `;

    const matchedKeys = new Set<string>();
    const rows: {
      stockId: number | null;
      requestedTicker: string | null;
      ticker: string | null;
      canonicalTicker: string | null;
      companyName: string | null;
    }[] = result.rows.map((row) => {
      const tickerKey = this.normalizePortfolioSymbol(row.ticker);
      const canonicalKey = this.normalizePortfolioSymbol(row.canonical_ticker);
      if (tickerKey) matchedKeys.add(tickerKey);
      if (canonicalKey) matchedKeys.add(canonicalKey);
      return {
        stockId: Number(row.stock_id),
        requestedTicker: row.canonical_ticker || row.ticker || null,
        ticker: row.ticker,
        canonicalTicker: row.canonical_ticker,
        companyName: row.company_name,
      };
    });

    for (const identifier of uniqueIdentifiers) {
      if (!matchedKeys.has(identifier)) {
        rows.push({
          stockId: null,
          requestedTicker: identifier,
          ticker: null,
          canonicalTicker: null,
          companyName: null,
        });
      }
    }

    return rows;
  }

  private async stampAndNotifyCompletedIngestionJobs(
    jobs: StockIngestionJobProgress[],
    requestedBy: string,
    auditRequestIds: Set<number>
  ): Promise<void> {
    const completedJobs = jobs.filter(
      (job) =>
        auditRequestIds.has(job.request_id) &&
        job.portfolio_id != null &&
        Number(job.portfolio_id) > 0 &&
        this.isCoreIngestionComplete(job)
    );
    if (completedJobs.length === 0) return;

    const userInfo = await this.supportMailService.getUserInfoByEmail(
      requestedBy
    );

    for (const job of completedJobs) {
      const uniqueIdentifiers = this.getIngestionJobIdentifiers(job);
      if (uniqueIdentifiers.length === 0 || job.portfolio_id == null) {
        continue;
      }

      try {
        const updateResult = await this.queryEngine.executeSql<{
          stock_id: number;
          ticker: string | null;
          canonical_ticker: string | null;
          company_name: string | null;
        }>`
          WITH requested_stocks AS (
            SELECT DISTINCT ON (s.stock_id)
              s.stock_id,
              s.ticker,
              s.canonical_ticker,
              det.company_name
            FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
            LEFT JOIN ${sql.raw(
              VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
            )} det
              ON det.stock_id = s.stock_id
            WHERE UPPER(TRIM(COALESCE(s.ticker, ''))) IN (${sql.join(
              uniqueIdentifiers.map((ticker) => sql`${ticker}`),
              sql`, `
            )})
              OR UPPER(TRIM(COALESCE(s.canonical_ticker, ''))) IN (${sql.join(
                uniqueIdentifiers.map((ticker) => sql`${ticker}`),
                sql`, `
              )})
            ORDER BY s.stock_id, det.price_date DESC NULLS LAST
          )
          UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
          SET actioned_by = ${userInfo.fullName}
          FROM requested_stocks rs
          WHERE ps.portfolio_id = ${Number(job.portfolio_id)}
            AND ps.stock_id = rs.stock_id
            AND TRIM(COALESCE(ps.actioned_by, '')) = ''
          RETURNING ps.stock_id, rs.ticker, rs.canonical_ticker, rs.company_name
        `;

        if (updateResult.rows.length > 0) {
          await this.supportMailService.notifyNewStocksAdded({
            stocks: updateResult.rows.map((row) => ({
              stockId: Number(row.stock_id),
              ticker: row.ticker,
              canonicalTicker: row.canonical_ticker,
              companyName: row.company_name,
            })),
            portfolioId: Number(job.portfolio_id),
            userFullName: userInfo.fullName,
            userEmail: userInfo.email || requestedBy,
          });
        }
      } catch (error) {
        this.logger.error(
          `Failed to stamp actioned_by / notify for ingestion request ${job.request_id}:`,
          error
        );
      }
    }
  }

  private async notifyFailedIngestionJobs(
    jobs: StockIngestionJobProgress[],
    requestedBy: string,
    auditRequestIds: Set<number>
  ): Promise<void> {
    const failedJobs = jobs.filter(
      (job) =>
        auditRequestIds.has(job.request_id) &&
        this.isCoreIngestionFailed(job) &&
        !this.alertedFailedIngestionRequestIds.has(job.request_id)
    );
    if (failedJobs.length === 0) return;

    const userInfo = await this.supportMailService.getUserInfoByEmail(
      requestedBy
    );

    for (const job of failedJobs) {
      const identifiers = this.getIngestionJobIdentifiers(job);
      const stocks =
        identifiers.length > 0
          ? await this.getNewStockAuditRowsForIdentifiers(identifiers)
          : [
              {
                stockId: null,
                requestedTicker: `Request ${job.request_id}`,
                ticker: null,
                canonicalTicker: null,
                companyName: null,
              },
            ];

      await this.supportMailService.notifyNewStocksAddFailed({
        stocks,
        portfolioId: job.portfolio_id,
        userFullName: userInfo.fullName,
        userEmail: userInfo.email || requestedBy,
        status: job.core_status || job.overall_status,
        message: job.ui_message,
      });

      this.alertedFailedIngestionRequestIds.add(job.request_id);
    }
  }

  async getStockIngestionJobs(
    requestedBy: string,
    limit = 500,
    auditedRequestIds: number[] = []
  ): Promise<StockIngestionJobProgress[]> {
    const safeLimit = Math.max(1, Math.min(limit, 100));
    const semanticViewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_INGESTION_JOB_PROGRESS;
    const parseRequestedTickers = (value: unknown): string[] => {
      if (value === null || value === undefined) {
        return [];
      }
      if (typeof Buffer !== 'undefined' && Buffer.isBuffer(value)) {
        return parseRequestedTickers(value.toString('utf8'));
      }
      if (Array.isArray(value)) {
        return value.map((ticker) => String(ticker)).filter(Boolean);
      }

      if (typeof value !== 'string') {
        return [];
      }

      const normalized = value.trim();
      if (!normalized.startsWith('{') || !normalized.endsWith('}')) {
        return normalized ? [normalized] : [];
      }

      const inner = normalized.slice(1, -1).trim();
      if (!inner) {
        return [];
      }

      return inner
        .split(',')
        .map((ticker) => ticker.trim().replace(/^"(.*)"$/, '$1'))
        .filter(Boolean);
    };
    const parseTerminalFlag = (value: unknown) => {
      if (typeof value === 'boolean') {
        return value;
      }

      if (typeof value === 'number') {
        return value === 1;
      }

      if (typeof value === 'string') {
        return value === '1' || value.toLowerCase() === 'true';
      }

      return false;
    };
    let result: Awaited<ReturnType<typeof this.database.execute>>;

    this.logger.log(
      `Getting stock ingestion jobs for requested by: ${requestedBy}`
    );

    try {
      result = await this.database.execute(sql`
        SELECT
          request_id,
          portfolio_id,
          requested_tickers,
          requested_canonical_tickers AS canonical_tickers_src,
          child_jobs_total,
          child_jobs_started,
          child_jobs_succeeded,
          child_jobs_failed,
          child_jobs_running,
          overall_status,
          core_status,
          ai_status,
          active_stage,
          progress_pct,
          ui_message,
          is_terminal,
          created_at,
          updated_at,
          completed_at
        FROM ${sql.raw(semanticViewName)}
        WHERE requested_by = ${requestedBy}
        ORDER BY updated_at DESC, request_id DESC
        LIMIT ${safeLimit}
      `);
    } catch (error) {
      this.logger.error(
        `Failed to query stock ingestion jobs from ${semanticViewName}: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
      throw new InternalServerErrorException(
        'Failed to load stock ingestion jobs'
      );
    }

    const jobs = result.rows.map((row) => {
      const typedRow = row as Record<string, unknown>;

      return {
        request_id: Number(typedRow.request_id),
        portfolio_id:
          typedRow.portfolio_id === null || typedRow.portfolio_id === undefined
            ? null
            : Number(typedRow.portfolio_id),
        requested_tickers: parseRequestedTickers(
          readPgRowField(typedRow, 'requested_tickers', 'requestedTickers')
        ),
        canonical_tickers: parseRequestedTickers(
          readPgRowField(
            typedRow,
            'canonical_tickers_src',
            'requested_canonical_tickers',
            'requestedCanonicalTickers',
            'canonical_tickers'
          )
        ),
        child_jobs_total: Number(typedRow.child_jobs_total ?? 0),
        child_jobs_started: Number(typedRow.child_jobs_started ?? 0),
        child_jobs_succeeded: Number(typedRow.child_jobs_succeeded ?? 0),
        child_jobs_failed: Number(typedRow.child_jobs_failed ?? 0),
        child_jobs_running: Number(typedRow.child_jobs_running ?? 0),
        overall_status:
          typedRow.overall_status === null ||
          typedRow.overall_status === undefined
            ? null
            : String(typedRow.overall_status),
        core_status:
          typedRow.core_status === null || typedRow.core_status === undefined
            ? null
            : String(typedRow.core_status),
        ai_status:
          typedRow.ai_status === null || typedRow.ai_status === undefined
            ? null
            : String(typedRow.ai_status),
        active_stage:
          typedRow.active_stage === null || typedRow.active_stage === undefined
            ? null
            : String(typedRow.active_stage),
        progress_pct:
          typedRow.progress_pct === null || typedRow.progress_pct === undefined
            ? null
            : Number(typedRow.progress_pct),
        ui_message:
          typedRow.ui_message === null || typedRow.ui_message === undefined
            ? null
            : String(typedRow.ui_message),
        is_terminal: parseTerminalFlag(typedRow.is_terminal),
        created_at: String(typedRow.created_at),
        updated_at: String(typedRow.updated_at),
        completed_at:
          typedRow.completed_at === null || typedRow.completed_at === undefined
            ? null
            : String(typedRow.completed_at),
      };
    });

    const auditRequestIdSet = new Set(
      auditedRequestIds.filter((id) => Number.isFinite(id) && id > 0)
    );
    if (auditRequestIdSet.size > 0) {
      await this.stampAndNotifyCompletedIngestionJobs(
        jobs,
        requestedBy,
        auditRequestIdSet
      );
      await this.notifyFailedIngestionJobs(
        jobs,
        requestedBy,
        auditRequestIdSet
      );
    }

    return jobs;
  }

  async createPortfolio(
    userId: number,
    name: string,
    requestedBy: string,
    tickers: string[],
    catalogIds?: string[],
    canonicalTickers?: string[]
  ): Promise<any> {
    return this.database.transaction(async (tx) => {
      try {
        const portfolioResult = await tx.execute(sql`
          INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
          (portfolio_name, owner_id, user_id, created_at)
          VALUES (${name}, 'ef_admin', ${userId}, NOW())
          RETURNING portfolio_id
        `);

        const portfolioId = (portfolioResult.rows[0] as any).portfolio_id;

        // 3. Trigger ingestion for provided stocks
        const identifiersCount =
          (tickers?.length || 0) +
          (catalogIds?.length || 0) +
          (canonicalTickers?.length || 0);

        if (identifiersCount > 0) {
          const { existing, missing } =
            await this.findExistingStocksByIdentifiers(
              tickers,
              catalogIds,
              canonicalTickers
            );

          // Restore market authorization check for existing stocks
          const allowedMarkets = await this.getAllowedMarkets(userId);
          if (allowedMarkets) {
            const unauthorized = existing.filter(
              (s) => s.country_name && !allowedMarkets.includes(s.country_name)
            );
            if (unauthorized.length > 0) {
              const unauthorizedTickers = unauthorized
                .map((s) => s.ticker)
                .join(', ');
              throw new ForbiddenException(
                `You are not authorized to add stocks from the following markets: ${unauthorizedTickers}`
              );
            }
          }

          if (existing.length > 0) {
            for (const stock of existing) {
              await tx.execute(sql`
                INSERT INTO ${sql.raw(
                  TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
                )}
                (portfolio_id, stock_id, last_updated, action, quantity, avg_buy_price, currency_code, country_name, country_name_display)
                VALUES (${portfolioId}, ${
                stock.stock_id
              }, NOW(), 'Inactive', 0, 0, ${stock.local_currency || 'USD'}, ${
                stock.country_name || null
              }, ${stock.country_name_display || null})
                ON CONFLICT (portfolio_id, stock_id) 
                DO UPDATE SET action = 'Inactive', last_updated = NOW(), country_name_display = EXCLUDED.country_name_display
                WHERE LOWER(${sql.raw(
                  TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
                )}.action) = 'delete'
              `);
            }
          }

          if (
            missing.tickers.length > 0 ||
            missing.catalogIds.length > 0 ||
            missing.canonicalTickers.length > 0
          ) {
            await this.triggerExternalIngestion(
              missing.tickers,
              requestedBy,
              portfolioId,
              missing.catalogIds,
              missing.canonicalTickers
            );
          }
        }

        return { portfolio_id: portfolioId, success: true };
      } catch (error: any) {
        this.logger.error(`Error creating portfolio: ${error.message}`, {
          code: error.code,
          detail: error.detail,
          stack: error.stack,
          query: error.query,
          params: error.params,
        });
        if (
          error.code === '23505' ||
          error.message?.includes('duplicate key')
        ) {
          return await this.handlePortfolioSequenceSyncError(
            userId,
            name,
            requestedBy,
            tickers,
            error
          );
        }
        throw new InternalServerErrorException('Failed to create portfolio');
      }
    });
  }

  async updatePortfolio(
    id: number,
    name: string,
    requestedBy: string,
    tickers: string[],
    catalogIds: string[] | undefined,
    canonicalTickers: string[] | undefined,
    requestingUserId: number,
    role?: string
  ): Promise<any> {
    await this.assertPortfolioWriteAllowed(id, requestingUserId, role);

    return this.database.transaction(async (tx) => {
      try {
        await tx.execute(sql`
          UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
          SET portfolio_name = ${name}
          WHERE portfolio_id = ${id}
        `);

        // Resolve all new identifiers to stock objects
        const whereConditions = [];
        if (tickers && tickers.length > 0) {
          whereConditions.push(
            sql`ticker IN (${sql.join(
              tickers.map((t) => sql`${t}`),
              sql`, `
            )})`
          );
        }
        // catalog_id matching removed because column does not exist in ingest_db.stocks
        // if (catalogIds && catalogIds.length > 0) {
        //   whereConditions.push(sql`catalog_id IN (${sql.join(catalogIds.map((id) => sql`${id}`), sql`, `)})`);
        // }
        if (canonicalTickers && canonicalTickers.length > 0) {
          whereConditions.push(
            sql`canonical_ticker IN (${sql.join(
              canonicalTickers.map((ct) => sql`${ct}`),
              sql`, `
            )})`
          );
        }

        const stocksResult =
          whereConditions.length > 0
            ? await tx.execute(sql`
              SELECT stock_id, ticker, canonical_ticker, currency_code, country_name, country_name_display 
              FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)}
              WHERE ${sql.join(whereConditions, sql` OR `)}
            `)
            : { rows: [] };

        // 4. Trigger ingestion for additions (External Ingestion Pipeline handles linking)
        const identifiersCount =
          (tickers?.length || 0) +
          (catalogIds?.length || 0) +
          (canonicalTickers?.length || 0);

        if (identifiersCount > 0) {
          const softDeletedRestores = await this.findSoftDeletedStocksToRestore(
            id,
            tickers,
            canonicalTickers
          );
          const restoreAuditUser =
            softDeletedRestores.length > 0
              ? await this.supportMailService.getLoggedUserInfo(
                  requestingUserId
                )
              : null;

          if (softDeletedRestores.length > 0) {
            const ownerId = await this.getPortfolioOwnerId(id);
            const allowedMarkets = await this.getAllowedMarkets(ownerId);
            if (allowedMarkets) {
              const unauthorized = softDeletedRestores.filter(
                (s) =>
                  s.country_name && !allowedMarkets.includes(s.country_name)
              );
              if (unauthorized.length > 0) {
                const unauthorizedTickers = unauthorized
                  .map((s) => s.ticker)
                  .join(', ');
                throw new ForbiddenException(
                  `You are not authorized to add stocks from the following markets: ${unauthorizedTickers}`
                );
              }
            }

            for (const stock of softDeletedRestores) {
              const restoreResult = await tx.execute(sql`
                INSERT INTO ${sql.raw(
                  TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
                )}
                (portfolio_id, stock_id, last_updated, action, actioned_by, quantity, avg_buy_price, currency_code, country_name, country_name_display)
                VALUES (${id}, ${stock.stock_id}, NOW(), 'Inactive', ${
                restoreAuditUser?.fullName || 'Unknown User'
              }, 0, 0, ${stock.local_currency || 'USD'}, ${
                stock.country_name || null
              }, ${stock.country_name_display || null})
                ON CONFLICT (portfolio_id, stock_id)
                DO UPDATE SET action = 'Inactive',
                  actioned_by = ${restoreAuditUser?.fullName || 'Unknown User'},
                  last_updated = NOW(),
                  country_name_display = EXCLUDED.country_name_display
                WHERE LOWER(${sql.raw(
                  TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
                )}.action) = 'delete'
              `);

              if ((restoreResult.rowCount ?? 0) > 0 && restoreAuditUser) {
                await this.supportMailService.notifyStockRestore(
                  stock.stock_id,
                  restoreAuditUser.fullName,
                  restoreAuditUser.email
                );
              }
            }
          }

          const restoredSymbolKeys = new Set<string>();
          for (const row of softDeletedRestores) {
            const tickerKey = this.normalizePortfolioSymbol(row.ticker);
            const canonicalKey = this.normalizePortfolioSymbol(
              row.canonical_ticker
            );
            if (tickerKey) restoredSymbolKeys.add(tickerKey);
            if (canonicalKey) restoredSymbolKeys.add(canonicalKey);
          }
          const ingestionTickers = (tickers || []).filter(
            (ticker) =>
              !restoredSymbolKeys.has(this.normalizePortfolioSymbol(ticker))
          );
          const ingestionCanonicalTickers = (canonicalTickers || []).filter(
            (ticker) =>
              !restoredSymbolKeys.has(this.normalizePortfolioSymbol(ticker))
          );
          const stringIdentifiersSatisfiedByRestore =
            ((tickers?.length || 0) > 0 ||
              (canonicalTickers?.length || 0) > 0) &&
            ingestionTickers.length === 0 &&
            ingestionCanonicalTickers.length === 0;
          const ingestionCatalogIds = stringIdentifiersSatisfiedByRestore
            ? []
            : catalogIds || [];

          if (
            ingestionTickers.length > 0 ||
            ingestionCatalogIds.length > 0 ||
            ingestionCanonicalTickers.length > 0
          ) {
            await this.triggerExternalIngestion(
              ingestionTickers,
              requestedBy,
              id,
              ingestionCatalogIds,
              ingestionCanonicalTickers
            );
          }
        }

        return { success: true };
      } catch (error: any) {
        this.logger.error(
          `Error updating portfolio ${id}: ${error.message}`,
          error
        );
        throw new InternalServerErrorException('Failed to update portfolio');
      }
    });
  }

  async addStocksToPortfolio(
    id: number,
    tickers: string[],
    requestedBy: string,
    catalogIds: string[] | undefined,
    canonicalTickers: string[] | undefined,
    requestingUserId: number,
    role?: string
  ): Promise<any> {
    const identifiersCount =
      (tickers?.length || 0) +
      (catalogIds?.length || 0) +
      (canonicalTickers?.length || 0);
    if (identifiersCount === 0) return { success: true, count: 0 };

    await this.assertPortfolioWriteAllowed(id, requestingUserId, role);

    this.logger.log(
      `Smart Ingestion: processing ${identifiersCount} stocks for portfolio ${id}`
    );

    const ownerId = await this.getPortfolioOwnerId(id);

    const softDeletedRestores = await this.findSoftDeletedStocksToRestore(
      id,
      tickers,
      canonicalTickers
    );
    const restoredStockIds = new Set(
      softDeletedRestores.map((r: { stock_id: number }) => r.stock_id)
    );
    const preferredStockIdBySymbol = new Map<string, number>();
    for (const r of softDeletedRestores) {
      const k = this.normalizePortfolioSymbol(
        (r as { canonical_ticker?: string; ticker?: string })
          .canonical_ticker || (r as { ticker?: string }).ticker
      );
      if (k) {
        preferredStockIdBySymbol.set(k, (r as { stock_id: number }).stock_id);
      }
    }

    const satisfiedKeys = new Set<string>();
    for (const r of softDeletedRestores) {
      for (const raw of [...(tickers || []), ...(canonicalTickers || [])]) {
        if (this.inputMatchesStockRow(raw, r)) {
          satisfiedKeys.add(this.normalizePortfolioSymbol(raw));
        }
      }
    }

    if (softDeletedRestores.length > 0) {
      this.logger.log(
        `Restoring ${softDeletedRestores.length} soft-deleted portfolio row(s) for portfolio ${id} (no duplicate listings / ingest for these symbols)`
      );
    }

    const { existing, missing: rawMissing } =
      await this.findExistingStocksByIdentifiers(
        tickers,
        catalogIds,
        canonicalTickers
      );

    const existingToUpsert = existing.filter((row: any) => {
      if (restoredStockIds.has(row.stock_id)) {
        return false;
      }
      const sym = this.normalizePortfolioSymbol(
        row.canonical_ticker || row.ticker
      );
      const preferred = sym ? preferredStockIdBySymbol.get(sym) : undefined;
      if (preferred != null && row.stock_id !== preferred) {
        return false;
      }
      return true;
    });

    for (const row of existingToUpsert) {
      for (const raw of [...(tickers || []), ...(canonicalTickers || [])]) {
        if (this.inputMatchesStockRow(raw, row)) {
          satisfiedKeys.add(this.normalizePortfolioSymbol(raw));
        }
      }
    }

    const allStocksForMarketCheck = [
      ...softDeletedRestores,
      ...existingToUpsert,
    ];

    const allowedMarkets = await this.getAllowedMarkets(ownerId);
    if (allowedMarkets) {
      const unauthorized = allStocksForMarketCheck.filter(
        (s) => s.country_name && !allowedMarkets.includes(s.country_name)
      );
      if (unauthorized.length > 0) {
        const unauthorizedTickers = unauthorized
          .map((s) => s.ticker)
          .join(', ');
        throw new ForbiddenException(
          `You are not authorized to add stocks from the following markets: ${unauthorizedTickers}`
        );
      }
    }

    const restoreAuditUser =
      softDeletedRestores.length > 0
        ? await this.supportMailService.getLoggedUserInfo(requestingUserId)
        : null;

    for (const stock of softDeletedRestores) {
      const restoreResult = await this.database.execute(sql`
        INSERT INTO ${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
        )}
        (portfolio_id, stock_id, last_updated, action, actioned_by, quantity, avg_buy_price, currency_code, country_name, country_name_display)
        VALUES (${id}, ${stock.stock_id}, NOW(), 'Inactive', ${
        restoreAuditUser?.fullName || 'Unknown User'
      }, 0, 0, ${stock.local_currency || 'USD'}, ${
        stock.country_name || null
      }, ${stock.country_name_display || null})
        ON CONFLICT (portfolio_id, stock_id) 
        DO UPDATE SET action = 'Inactive',
          actioned_by = ${restoreAuditUser?.fullName || 'Unknown User'},
          last_updated = NOW(),
          country_name_display = EXCLUDED.country_name_display
        WHERE LOWER(${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
        )}.action) = 'delete'
      `);

      if ((restoreResult.rowCount ?? 0) > 0 && restoreAuditUser) {
        await this.supportMailService.notifyStockRestore(
          stock.stock_id,
          restoreAuditUser.fullName,
          restoreAuditUser.email
        );
      }
    }

    if (existingToUpsert.length > 0) {
      this.logger.log(
        `Adding ${existingToUpsert.length} existing stocks directly to portfolio ${id}`
      );
      for (const stock of existingToUpsert) {
        await this.database.execute(sql`
          INSERT INTO ${sql.raw(
            TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
          )}
          (portfolio_id, stock_id, last_updated, action, quantity, avg_buy_price, currency_code, country_name, country_name_display)
          VALUES (${id}, ${stock.stock_id}, NOW(), 'Inactive', 0, 0, ${
          stock.local_currency || 'USD'
        }, ${stock.country_name || null}, ${stock.country_name_display || null})
          ON CONFLICT (portfolio_id, stock_id) 
          DO UPDATE SET action = 'Inactive', last_updated = NOW(), country_name_display = EXCLUDED.country_name_display
          WHERE LOWER(${sql.raw(
            TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
          )}.action) = 'delete'
        `);
      }
    }

    const hasStringIdentifiers =
      (tickers?.length || 0) + (canonicalTickers?.length || 0) > 0;
    const stringIdentifiersSatisfied =
      hasStringIdentifiers &&
      (tickers || []).every((t) =>
        satisfiedKeys.has(this.normalizePortfolioSymbol(t))
      ) &&
      (canonicalTickers || []).every((t) =>
        satisfiedKeys.has(this.normalizePortfolioSymbol(t))
      );

    const ingestionMissing = {
      tickers: (tickers || []).filter(
        (t) => !satisfiedKeys.has(this.normalizePortfolioSymbol(t))
      ),
      canonicalTickers: (canonicalTickers || []).filter(
        (t) => !satisfiedKeys.has(this.normalizePortfolioSymbol(t))
      ),
      catalogIds:
        stringIdentifiersSatisfied && hasStringIdentifiers
          ? []
          : rawMissing.catalogIds || [],
    };

    let ingestionResponse: any = {
      success: true,
      count: softDeletedRestores.length + existingToUpsert.length,
    };

    if (
      ingestionMissing.tickers.length > 0 ||
      ingestionMissing.catalogIds.length > 0 ||
      ingestionMissing.canonicalTickers.length > 0
    ) {
      this.logger.log(
        `Triggering ingestion for ${
          ingestionMissing.tickers.length +
          ingestionMissing.catalogIds.length +
          ingestionMissing.canonicalTickers.length
        } new stocks`
      );
      ingestionResponse = await this.triggerExternalIngestion(
        ingestionMissing.tickers,
        requestedBy,
        id,
        ingestionMissing.catalogIds,
        ingestionMissing.canonicalTickers
      );
    }

    const existingMetadata = [...softDeletedRestores, ...existingToUpsert].map(
      (s) => ({
        ticker: s.canonical_ticker || s.ticker,
        companyName: 'Existing Stock',
        marketName: s.country_name_display || 'Global',
        status: 'Added',
      })
    );

    // Attach metadata for the frontend success modal
    return {
      ...ingestionResponse,
      existingMetadata,
    };
  }

  async deletePortfolio(
    id: number,
    requestingUserId: number,
    role?: string
  ): Promise<any> {
    if (id === PortfolioService.SHARED_PORTFOLIO_ID) {
      if (role !== 'admin') {
        throw new ForbiddenException(
          'Only administrators can delete the shared default portfolio'
        );
      }
    } else {
      await this.assertPortfolioWriteAllowed(id, requestingUserId, role);
    }

    return this.database.transaction(async (tx) => {
      try {
        // 1. Delete associated stocks first
        await tx.execute(sql`
          DELETE FROM ${sql.raw(
            TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
          )}
          WHERE portfolio_id = ${id}
        `);

        // 2. Delete the portfolio itself
        const result = await tx.execute(sql`
          DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
          WHERE portfolio_id = ${id}
          RETURNING portfolio_id
        `);

        if (result.rows.length === 0) {
          throw new BadRequestException(`Portfolio with ID ${id} not found`);
        }

        return { success: true, portfolio_id: id };
      } catch (error: any) {
        if (error instanceof BadRequestException) throw error;
        this.logger.error(
          `Error deleting portfolio ${id}: ${error.message}`,
          error
        );
        throw new InternalServerErrorException('Failed to delete portfolio');
      }
    });
  }

  async getGlobalWatchlist(
    userId: number,
    country?: string
  ): Promise<PortfolioStocksDetails[]> {
    // Market names only: ingest_db.stocks.is_peer must be FALSE (excludes TRUE and NULL).
    const [displayLabels, portfolioIdsResult] = await Promise.all([
      this.resolveAssignmentDisplayLabels(userId),
      this.queryEngine.executeSql<{ portfolio_id: number }>`
        SELECT portfolio_id
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
        WHERE user_id = ${userId} OR portfolio_id = 4
      `,
    ]);

    const portfolioIds = portfolioIdsResult.rows
      .map((row) => Number(row.portfolio_id))
      .filter((portfolioId) => Number.isFinite(portfolioId));

    if (portfolioIds.length === 0) {
      return [];
    }

    const marketFilter =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
        ? sql`AND FALSE`
        : sql`AND ${this.buildAssignedMarketDisplayClause('v', displayLabels)}`;

    const whereClause =
      country && country !== 'Global'
        ? sql`AND v.country_name_display = ${country}`
        : sql``;

    const globalWatchlist = await this.queryEngine
      .executeSql<PortfolioStocksDetails>`
      WITH portfolio_holdings AS (
        SELECT
          ps.stock_id,
          MAX(ps.quantity) as quantity,
          MAX(ps.priority) as priority,
          MAX(ps.portfolio_id) as portfolio_id,
          CASE
            WHEN BOOL_OR(LOWER(COALESCE(ps.action, '')) = 'active') THEN 'Active'
            WHEN BOOL_OR(LOWER(COALESCE(ps.action, '')) = 'inactive') THEN 'Inactive'
            ELSE MAX(ps.action)
          END as action
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
        INNER JOIN ${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
        )} s_ps ON ps.stock_id = s_ps.stock_id AND s_ps.is_peer = false
        WHERE ps.portfolio_id IN (${sql.join(
          portfolioIds.map((portfolioId) => sql`${portfolioId}`),
          sql`, `
        )})
          AND (ps.action IS NULL OR LOWER(ps.action) != 'delete')
        GROUP BY ps.stock_id
      )
      SELECT *
      FROM (
        SELECT DISTINCT ON (v.stock_id)
          ph.portfolio_id,
          v.stock_id,
          v.ticker,
          v.canonical_ticker,
          v.company_name,
          s.sector,
          v.country_name,
          v.country_name_display,
          ph.action,
          ph.quantity,
          v.local_currency,
          v.last_price_local_curr,
          v.last_price_usd,
          v.off_market_price_local_curr,
          v.off_market_price_usd,
          ph.quantity * v.last_price_local_curr as value_local_curr,
          ph.quantity * v.last_price_usd as value_usd,
          v.day_price_change_local_curr,
          v.day_price_change_usd,
          v.day_price_change_pct,
          v.yfinance_closing_price,
          v.yfinance_close_price_change_pct,
          v.yfinance_close_price_change,
          v.volume,
          v.volume_30d,
          v.off_market_volume,
          v.off_market_volume_30d,
          v.sentiment_score,
          v.sentiment_label,
          v.flag_type,
          v.flag_description,
          v.price_date,
          ph.priority
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
        )} v
        JOIN ${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
        )} s ON v.stock_id = s.stock_id AND s.is_peer = false
        JOIN portfolio_holdings ph ON v.stock_id = ph.stock_id
        WHERE (ph.action IS NULL OR LOWER(ph.action) != 'delete')
          ${marketFilter}
          ${whereClause}
        ORDER BY v.stock_id, v.price_date DESC
      ) t
      ORDER BY COALESCE(t.priority, 0) DESC, t.stock_id DESC
    `;

    const result = await this.attachLatestSentimentReasons(
      globalWatchlist.rows
    );
    return applyYfinancePriceDataConfigToRows(result);
  }

  private async attachLatestSentimentReasons<
    T extends { stock_id?: number | null; sentiment_reasons?: unknown }
  >(rows: T[]): Promise<T[]> {
    if (rows.length === 0) {
      return rows;
    }

    const stockIds = Array.from(
      new Set(
        rows
          .map((row) => row.stock_id)
          .filter((stockId): stockId is number => typeof stockId === 'number')
      )
    );

    if (stockIds.length === 0) {
      return rows;
    }

    const latestSentimentRows = await this.queryEngine.executeSql<{
      stock_id: number;
      sentiment_reasons: unknown;
    }>`
      SELECT DISTINCT ON (stock_id)
        stock_id,
        sentiment_reasons
      FROM ${sql.raw(`${SCHEMA_NAMES.TRANSFORM_DB}.stocks_sentiment_analysis`)}
      WHERE stock_id IN (${sql.join(
        stockIds.map((stockId) => sql`${stockId}`),
        sql`, `
      )})
      ORDER BY stock_id, analyzed_at DESC
    `;

    const sentimentByStockId = new Map(
      latestSentimentRows.rows.map((row) => [
        row.stock_id,
        row.sentiment_reasons,
      ])
    );

    return rows.map((row) => {
      const fromTransform =
        typeof row.stock_id === 'number'
          ? sentimentByStockId.get(row.stock_id)
          : undefined;
      return {
        ...row,
        sentiment_reasons:
          fromTransform !== undefined && fromTransform !== null
            ? fromTransform
            : row.sentiment_reasons,
      };
    });
  }

  async deleteUserPortfolios(userId: number, tx?: any): Promise<void> {
    const executor = tx || this.database;

    const userResult = await this.queryEngine.executeSql`
      SELECT email FROM ingest_db.users WHERE user_id = ${userId}
    `;

    if (userResult.rows.length === 0) return;
    const userEmail = (userResult.rows[0] as any).email;

    const portfoliosResult = await executor.execute(sql`
      SELECT portfolio_id
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
      WHERE owner_id = ${userEmail}
    `);

    const portfolioIds = portfoliosResult.rows.map((r: any) => r.portfolio_id);

    for (const id of portfolioIds) {
      await executor.execute(sql`
        DELETE FROM ${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
        )}
        WHERE portfolio_id = ${id}
      `);
      await executor.execute(sql`
        DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
        WHERE portfolio_id = ${id}
      `);
    }
  }

  async checkTickersExist(tickers: string[]): Promise<Record<string, boolean>> {
    if (!tickers || tickers.length === 0) return {};

    const stocksResult = await this.queryEngine.executeSql<{ ticker: string }>`
      SELECT ticker 
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)}
      WHERE ticker IN (${sql.join(
        tickers.map((t) => sql`${t}`),
        sql`, `
      )})
    `;

    const existingTickers = new Set(
      stocksResult.rows.map((r) => r.ticker.toUpperCase())
    );
    const result: Record<string, boolean> = {};

    for (const ticker of tickers) {
      result[ticker] = existingTickers.has(ticker.toUpperCase());
    }

    return result;
  }

  private normalizePortfolioSymbol(s: string | null | undefined): string {
    if (s == null) return '';
    const t = s.trim();
    return t ? t.toUpperCase() : '';
  }

  private inputMatchesStockRow(
    input: string,
    row: { ticker?: string | null; canonical_ticker?: string | null }
  ): boolean {
    const n = this.normalizePortfolioSymbol(input);
    if (!n) return false;
    return (
      n === this.normalizePortfolioSymbol(row.ticker) ||
      n === this.normalizePortfolioSymbol(row.canonical_ticker)
    );
  }

  /**
   * Rows in portfolio_stocks for this portfolio with action = Delete whose ticker/canonical
   * match the request. Used to reactivate the exact prior stock_id instead of another listing
   * of the same symbol or the external ingest pipeline.
   */
  private async findSoftDeletedStocksToRestore(
    portfolioId: number,
    tickers: string[],
    canonicalTickers: string[] = []
  ): Promise<any[]> {
    const allInputs = [
      ...new Set(
        [...(tickers || []), ...(canonicalTickers || [])]
          .map((x) => this.normalizePortfolioSymbol(x))
          .filter(Boolean)
      ),
    ];
    if (allInputs.length === 0) {
      return [];
    }

    const result = await this.queryEngine.executeSql<any>`
      SELECT s.stock_id, s.ticker, s.canonical_ticker, s.country_name, det.country_name_display, det.local_currency
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
      JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
        ON ps.stock_id = s.stock_id
      LEFT JOIN ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
      )} det ON s.stock_id = det.stock_id
      WHERE ps.portfolio_id = ${portfolioId}
        AND LOWER(COALESCE(ps.action, '')) = 'delete'
    `;

    const seen = new Set<number>();
    return result.rows.filter((row: any) => {
      if (seen.has(row.stock_id)) return false;
      const hit =
        allInputs.includes(this.normalizePortfolioSymbol(row.ticker)) ||
        allInputs.includes(this.normalizePortfolioSymbol(row.canonical_ticker));
      if (!hit) return false;
      seen.add(row.stock_id);
      return true;
    });
  }

  private async findExistingStocksByIdentifiers(
    tickers: string[] = [],
    catalogIds: string[] = [],
    canonicalTickers: string[] = []
  ): Promise<{
    existing: any[];
    missing: {
      tickers: string[];
      catalogIds: string[];
      canonicalTickers: string[];
    };
  }> {
    const allInputStrings = [
      ...new Set(
        [...(tickers || []), ...(canonicalTickers || [])]
          .map((t) => (t != null ? String(t).trim() : ''))
          .filter((t) => t.length > 0)
      ),
    ];

    if (allInputStrings.length === 0) {
      return {
        existing: [],
        missing: {
          tickers: [],
          catalogIds:
            catalogIds && catalogIds.length > 0 ? [...catalogIds] : [],
          canonicalTickers: [],
        },
      };
    }

    const result = await this.queryEngine.executeSql<any>`
      SELECT s.stock_id, s.ticker, s.canonical_ticker, s.country_name, det.country_name_display, det.local_currency
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
      LEFT JOIN ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS
      )} det ON s.stock_id = det.stock_id
      WHERE s.ticker IN (${sql.join(
        allInputStrings.map((t) => sql`${t}`),
        sql`, `
      )})
         OR s.canonical_ticker IN (${sql.join(
           allInputStrings.map((t) => sql`${t}`),
           sql`, `
         )})
    `;

    const existing = result.rows;
    const rowSatisfiesInput = (input: string) =>
      existing.some((row) => this.inputMatchesStockRow(input, row));

    const missing = {
      tickers: (tickers || []).filter((t) => !rowSatisfiesInput(t)),
      catalogIds: catalogIds && catalogIds.length > 0 ? [...catalogIds] : [],
      canonicalTickers: (canonicalTickers || []).filter(
        (t) => !rowSatisfiesInput(t)
      ),
    };

    return { existing, missing };
  }

  private async getPortfolioOwnerId(portfolioId: number): Promise<number> {
    const result = await this.queryEngine.executeSql`
      SELECT user_id FROM ${sql.raw(
        TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO
      )}
      WHERE portfolio_id = ${portfolioId}
    `;
    if (result.rows.length === 0) {
      throw new BadRequestException(
        `Portfolio with ID ${portfolioId} not found`
      );
    }
    return (result.rows[0] as any).user_id;
  }
}

/**
 * PortfolioNewsService — news feed for both portfolio-mode and market-mode.
 * Covers: getPortfolioNews (portfolio-scoped), getUserPortfolioNews (market-scoped).
 */
import { Injectable, Logger } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { QueryEngine } from '../../../common/query-engine';
import {
  SCHEMA_NAMES,
  VIEW_NAMES,
} from '../../../common/database/constants';
import {
  PortfolioStocksMarketNews,
  PaginatedResponse,
} from '@ef-workspace/shared-utility';
import { PortfolioHelperService } from './portfolio-helper.service';
import {
  buildUserPortfolioEligibleStocksCte,
  buildNewsSourceTypeFilterSql,
  causalityPrimaryStockNewsRowFilters,
  withPortfolioTiming,
  formatPortfolioDebugContext,
  logPortfolioDebug,
} from './portfolio-query-helpers';

@Injectable()
export class PortfolioNewsService {
  private readonly logger = new Logger(PortfolioNewsService.name);

  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly helper: PortfolioHelperService
  ) {}

  // ---------------------------------------------------------------------------
  // Portfolio-mode news
  // ---------------------------------------------------------------------------

  async getPortfolioNews(
    portfolioId: number,
    limit = 250,
    offset = 0,
    sectors?: string[],
    sentiments?: string[],
    sourceTypes?: string[]
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    const debugContext = { portfolioId, limit, offset, sectors, sentiments, sourceTypes };

    const causalityNewsView = sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_CAUSALITY_NEWS_FEED
    );

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;
    const sourceTypeFilter = buildNewsSourceTypeFilterSql(sourceTypes);

    const rows = await withPortfolioTiming(
      this.logger,
      'getPortfolioNews',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<PortfolioStocksMarketNews>`
        WITH portfolio_stocks_scoped AS (
          SELECT DISTINCT v.stock_id
          FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
          WHERE v.portfolio_id = ${portfolioId}
            AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
        ),
        lateral_news AS (
          SELECT
            x.news_item_id, x.stock_id, x.ticker, x.headline, x.source_name, x.source_domain,
            x.published_at, x.fetched_at, x.canonical_url, x.sentiment_score, x.sentiment_label,
            x.source_type, x.canonical_ticker, x.sort_ts
          FROM portfolio_stocks_scoped ps
          INNER JOIN LATERAL (
            SELECT
              cf.news_item_id, cf.stock_id, cf.ticker, cf.headline, cf.source_name, cf.source_domain,
              cf.published_at, cf.fetched_at, cf.canonical_url,
              CASE
                WHEN trim(both ' ' from coalesce(cf.sentiment_score::text, '')) ~ '^[-+]?[0-9]+(\\.[0-9]+)?([eE][-+]?[0-9]+)?$'
                THEN trim(both ' ' from cf.sentiment_score::text)::double precision
                ELSE 0::double precision
              END AS sentiment_score,
              cf.sentiment_label, cf.source_type,
              (SELECT vsd.canonical_ticker
               FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} vsd
               WHERE vsd.stock_id = cf.stock_id
               ORDER BY vsd.price_date DESC NULLS LAST
               LIMIT 1) AS canonical_ticker,
              COALESCE(cf.published_at, cf.fetched_at) AS sort_ts
            FROM ${causalityNewsView} cf
            WHERE cf.stock_id = ps.stock_id
              AND ${causalityPrimaryStockNewsRowFilters()}
              AND COALESCE(cf.published_at, cf.fetched_at) >= (CURRENT_TIMESTAMP - INTERVAL '540 days')
              ${sourceTypeFilter}
            ORDER BY sort_ts DESC NULLS LAST, cf.fetched_at DESC NULLS LAST
            LIMIT 150
          ) x ON true
        )
        SELECT
          ${portfolioId}::int AS portfolio_id,
          (abs(hashtext(COALESCE(lateral_news.news_item_id::text, '') || '|' || lateral_news.stock_id::text || '|' || COALESCE(lateral_news.published_at::text, lateral_news.fetched_at::text, ''))) % 2147483647)::int AS news_id,
          lateral_news.stock_id,
          COALESCE(lateral_news.ticker, lateral_news.canonical_ticker, '')::text AS stock_symbol,
          COALESCE(lateral_news.headline, '')::text AS headline,
          COALESCE(lateral_news.headline, '')::text AS description,
          COALESCE(NULLIF(TRIM(COALESCE(lateral_news.source_name, '')), ''), NULLIF(TRIM(COALESCE(lateral_news.source_domain, '')), ''), '')::text AS source,
          COALESCE(lateral_news.published_at, lateral_news.fetched_at)::text AS published_date,
          COALESCE(lateral_news.canonical_url, '')::text AS url,
          COALESCE(lateral_news.ticker, lateral_news.canonical_ticker, '')::text AS stock_company,
          lateral_news.sentiment_score,
          COALESCE(NULLIF(TRIM(COALESCE(lateral_news.sentiment_label::text, '')), ''), 'Neutral')::text AS sentiment_label,
          COALESCE(lateral_news.fetched_at, lateral_news.published_at)::text AS created_at,
          0::int AS user_id,
          ''::text AS market_name,
          COALESCE(lateral_news.source_type, '')::text AS source_type,
          lateral_news.canonical_ticker
        FROM lateral_news
        ORDER BY lateral_news.sort_ts DESC NULLS LAST, lateral_news.canonical_ticker ASC, lateral_news.ticker ASC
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
  // Market-mode news
  // ---------------------------------------------------------------------------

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
    const displayLabels = await withPortfolioTiming(
      this.logger,
      'getUserPortfolioNews',
      'resolveAssignments',
      debugContext,
      () => this.helper.resolveAssignmentDisplayLabels(userId)
    );
    const c = (countryName || '').trim();
    const isGlobal = !c || c.toLowerCase() === 'global';
    const unrestricted = displayLabels === null;
    logPortfolioDebug(
      this.logger,
      `[portfolio-debug] getUserPortfolioNews.scope ${formatPortfolioDebugContext({
        ...debugContext,
        isGlobal,
        unrestricted,
        assignmentCount: displayLabels?.length ?? 'unrestricted',
      })}`
    );

    const eligibleStocksCte = buildUserPortfolioEligibleStocksCte(
      userId, countryName, displayLabels, sectors, sentiments
    );

    const causalityNewsViewUser = sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_CAUSALITY_NEWS_FEED
    );

    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;
    const sourceTypeFilter = buildNewsSourceTypeFilterSql(sourceTypes);

    const rows = await withPortfolioTiming(
      this.logger,
      'getUserPortfolioNews',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<PortfolioStocksMarketNews>`
        WITH ${eligibleStocksCte},
        lateral_news AS (
          SELECT
            x.news_item_id, x.stock_id, x.ticker, x.headline, x.source_name, x.source_domain,
            x.published_at, x.fetched_at, x.canonical_url, x.sentiment_score, x.sentiment_label,
            x.source_type, x.canonical_ticker, x.sort_ts
          FROM eligible_stocks es
          INNER JOIN LATERAL (
            SELECT
              cf.news_item_id, cf.stock_id, cf.ticker, cf.headline, cf.source_name, cf.source_domain,
              cf.published_at, cf.fetched_at, cf.canonical_url,
              CASE
                WHEN trim(both ' ' from coalesce(cf.sentiment_score::text, '')) ~ '^[-+]?[0-9]+(\\.[0-9]+)?([eE][-+]?[0-9]+)?$'
                THEN trim(both ' ' from cf.sentiment_score::text)::double precision
                ELSE 0::double precision
              END AS sentiment_score,
              cf.sentiment_label, cf.source_type,
              (SELECT vsd.canonical_ticker
               FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} vsd
               WHERE vsd.stock_id = cf.stock_id
               ORDER BY vsd.price_date DESC NULLS LAST
               LIMIT 1) AS canonical_ticker,
              COALESCE(cf.published_at, cf.fetched_at) AS sort_ts
            FROM ${causalityNewsViewUser} cf
            WHERE cf.stock_id = es.stock_id
              AND ${causalityPrimaryStockNewsRowFilters()}
              AND COALESCE(cf.published_at, cf.fetched_at) >= (CURRENT_TIMESTAMP - INTERVAL '540 days')
              ${sourceTypeFilter}
            ORDER BY sort_ts DESC NULLS LAST, cf.fetched_at DESC NULLS LAST
            LIMIT 150
          ) x ON true
        )
        SELECT
          0::int AS portfolio_id,
          (abs(hashtext(COALESCE(lateral_news.news_item_id::text, '') || '|' || lateral_news.stock_id::text || '|' || COALESCE(lateral_news.published_at::text, lateral_news.fetched_at::text, ''))) % 2147483647)::int AS news_id,
          lateral_news.stock_id,
          COALESCE(lateral_news.ticker, lateral_news.canonical_ticker, '')::text AS stock_symbol,
          COALESCE(lateral_news.headline, '')::text AS headline,
          COALESCE(lateral_news.headline, '')::text AS description,
          COALESCE(NULLIF(TRIM(COALESCE(lateral_news.source_name, '')), ''), NULLIF(TRIM(COALESCE(lateral_news.source_domain, '')), ''), '')::text AS source,
          COALESCE(lateral_news.published_at, lateral_news.fetched_at)::text AS published_date,
          COALESCE(lateral_news.canonical_url, '')::text AS url,
          COALESCE(lateral_news.ticker, lateral_news.canonical_ticker, '')::text AS stock_company,
          lateral_news.sentiment_score,
          COALESCE(NULLIF(TRIM(COALESCE(lateral_news.sentiment_label::text, '')), ''), 'Neutral')::text AS sentiment_label,
          COALESCE(lateral_news.fetched_at, lateral_news.published_at)::text AS created_at,
          0::int AS user_id,
          ''::text AS market_name,
          COALESCE(lateral_news.source_type, '')::text AS source_type,
          lateral_news.canonical_ticker
        FROM lateral_news
        ORDER BY lateral_news.sort_ts DESC NULLS LAST, lateral_news.canonical_ticker ASC, lateral_news.ticker ASC
        LIMIT ${fetchLimit} OFFSET ${offset}
      `
    );

    const hasNextPage = rows.rows.length > requestedLimit;
    const pageRows = hasNextPage ? rows.rows.slice(0, requestedLimit) : rows.rows;
    const numLimit = requestedLimit;
    const numOffset = Number(offset);
    const page = Math.floor(numOffset / numLimit) + 1;
    const total = hasNextPage ? numOffset + pageRows.length + 1 : numOffset + pageRows.length;

    const result = { data: pageRows, total, page, limit: numLimit, hasNextPage };
    logPortfolioDebug(
      this.logger,
      `[portfolio-debug] getUserPortfolioNews.result ${formatPortfolioDebugContext({
        ...debugContext,
        fetchedRows: rows.rows.length,
        returnedRows: pageRows.length,
        hasNextPage,
      })}`
    );
    return result;
  }
}

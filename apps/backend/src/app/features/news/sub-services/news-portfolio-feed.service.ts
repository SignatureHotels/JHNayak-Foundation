import { Injectable, Logger } from '@nestjs/common';
import {
  PaginatedResponse,
  PortfolioStocksMarketNews,
} from '@ef-workspace/shared-utility';
import { QueryEngine } from '../../../common/query-engine';
import { PortfolioHelperService } from '../../portfolio/sub-services/portfolio-helper.service';
import {
  buildNewsSourceTypeFilterSql,
  buildPortfolioStocksScopedCte,
  buildUserPortfolioEligibleStocksCte,
  formatPortfolioDebugContext,
  logPortfolioDebug,
  withPortfolioTiming,
} from '../../portfolio/sub-services/portfolio-query-helpers';
import {
  causalityPrimaryStockNewsRowFilters,
  PORTFOLIO_LATERAL_OUTER_SELECT_SQL,
  portfolioLateralInnerSelectSql,
} from '../news-query-helpers';
import { causalityNewsFeedViewSql } from './news-sql.constants';

@Injectable()
export class NewsPortfolioFeedService {
  private readonly logger = new Logger(NewsPortfolioFeedService.name);

  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly portfolioHelper: PortfolioHelperService
  ) {}

  async getPortfolioNewsLegacy(
    portfolioId: number,
    limit = 250,
    offset = 0,
    sectors?: string[],
    sentiments?: string[],
    sourceTypes?: string[]
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    const debugContext = {
      portfolioId,
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes,
    };
    const causalityNewsView = causalityNewsFeedViewSql();
    const requestedLimit = Math.max(1, Number(limit) || 1);
    const fetchLimit = requestedLimit + 1;
    const sourceTypeFilter = buildNewsSourceTypeFilterSql(sourceTypes);

    const rows = await withPortfolioTiming(
      this.logger,
      'getPortfolioNews',
      'dbQuery',
      debugContext,
      () => this.queryEngine.executeSql<PortfolioStocksMarketNews>`
        WITH ${buildPortfolioStocksScopedCte(portfolioId)},
        lateral_news AS (
          SELECT
            ${PORTFOLIO_LATERAL_OUTER_SELECT_SQL}
          FROM portfolio_stocks_scoped ps
          INNER JOIN LATERAL (
            SELECT
              ${portfolioLateralInnerSelectSql('cf')}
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
          COALESCE(NULLIF(TRIM(COALESCE(lateral_news.summary_short, '')), ''), COALESCE(lateral_news.headline, ''))::text AS description,
          COALESCE(NULLIF(TRIM(COALESCE(lateral_news.source_name, '')), ''), NULLIF(TRIM(COALESCE(lateral_news.source_domain, '')), ''), '')::text AS source,
          COALESCE(lateral_news.published_at, lateral_news.fetched_at)::text AS published_date,
          COALESCE(lateral_news.canonical_url, '')::text AS url,
          COALESCE(NULLIF(TRIM(COALESCE(lateral_news.company_name, '')), ''), COALESCE(lateral_news.ticker, lateral_news.canonical_ticker, ''))::text AS stock_company,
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

    return this.buildLegacyPaginatedResponse(
      rows.rows,
      requestedLimit,
      offset
    );
  }

  async getUserPortfolioNewsLegacy(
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
      () => this.portfolioHelper.resolveAssignmentDisplayLabels(userId)
    );
    const c = (countryName || '').trim();
    const isGlobal = !c || c.toLowerCase() === 'global';
    logPortfolioDebug(
      this.logger,
      `[portfolio-debug] getUserPortfolioNews.scope ${formatPortfolioDebugContext({
        ...debugContext,
        isGlobal,
        unrestricted: displayLabels === null,
        assignmentCount: displayLabels?.length ?? 'unrestricted',
      })}`
    );

    const eligibleStocksCte = buildUserPortfolioEligibleStocksCte(
      userId,
      countryName,
      displayLabels,
      sectors,
      sentiments
    );
    const causalityNewsView = causalityNewsFeedViewSql();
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
            ${PORTFOLIO_LATERAL_OUTER_SELECT_SQL}
          FROM eligible_stocks es
          INNER JOIN LATERAL (
            SELECT
              ${portfolioLateralInnerSelectSql('cf')}
            FROM ${causalityNewsView} cf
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
          COALESCE(NULLIF(TRIM(COALESCE(lateral_news.summary_short, '')), ''), COALESCE(lateral_news.headline, ''))::text AS description,
          COALESCE(NULLIF(TRIM(COALESCE(lateral_news.source_name, '')), ''), NULLIF(TRIM(COALESCE(lateral_news.source_domain, '')), ''), '')::text AS source,
          COALESCE(lateral_news.published_at, lateral_news.fetched_at)::text AS published_date,
          COALESCE(lateral_news.canonical_url, '')::text AS url,
          COALESCE(NULLIF(TRIM(COALESCE(lateral_news.company_name, '')), ''), COALESCE(lateral_news.ticker, lateral_news.canonical_ticker, ''))::text AS stock_company,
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

    const result = this.buildLegacyPaginatedResponse(
      rows.rows,
      requestedLimit,
      offset
    );
    logPortfolioDebug(
      this.logger,
      `[portfolio-debug] getUserPortfolioNews.result ${formatPortfolioDebugContext({
        ...debugContext,
        fetchedRows: rows.rows.length,
        returnedRows: result.data.length,
        hasNextPage: result.hasNextPage,
      })}`
    );
    return result;
  }

  private buildLegacyPaginatedResponse(
    allRows: PortfolioStocksMarketNews[],
    requestedLimit: number,
    offset: number
  ): PaginatedResponse<PortfolioStocksMarketNews> {
    const hasNextPage = allRows.length > requestedLimit;
    const pageRows = hasNextPage
      ? allRows.slice(0, requestedLimit)
      : allRows;
    const numOffset = Number(offset);
    const page = Math.floor(numOffset / requestedLimit) + 1;
    const total = hasNextPage
      ? numOffset + pageRows.length + 1
      : numOffset + pageRows.length;

    return {
      data: pageRows,
      total,
      page,
      limit: requestedLimit,
      hasNextPage,
    };
  }
}

import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import {
  NewsFeedItem,
  PaginatedResponse,
  PortfolioStocksMarketNews,
} from '@ef-workspace/shared-utility';
import {
  buildStockNewsFeedWhereClause,
  parseNewsFeedKind,
} from './news-query-helpers';
import {
  mapCausalityRowToNewsFeedItem,
  mapPortfolioNewsRowToFeedItem,
} from './sub-services/news-feed-mappers';
import { buildPaginatedResponse } from './sub-services/news-pagination.helpers';
import { NewsPortfolioFeedService } from './sub-services/news-portfolio-feed.service';
import { NewsStockFeedService } from './sub-services/news-stock-feed.service';

@Injectable()
export class NewsService {
  constructor(
    private readonly stockFeed: NewsStockFeedService,
    private readonly portfolioFeed: NewsPortfolioFeedService
  ) {}

  private checkStockId(stockId: number) {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }
  }

  /**
   * Unified stock feed.
   * - `kind=news`: causality feed only (paginated in DB).
   * - `kind=events` / `kind=all`: causality feed + `vw_stocks_events`, merged and sorted.
   */
  async getStockNewsFeed(
    stockId: number,
    limit = 100,
    offset = 0,
    kind?: string,
    startDate?: string,
    endDate?: string,
    search?: string,
    includeTotal = false
  ): Promise<PaginatedResponse<NewsFeedItem>> {
    this.checkStockId(stockId);
    const feedKind = parseNewsFeedKind(kind);

    if (feedKind === 'events' || feedKind === 'all') {
      return this.stockFeed.queryMergedStockFeed(
        stockId,
        limit,
        offset,
        feedKind,
        startDate,
        endDate,
        search,
        includeTotal
      );
    }

    const whereClause = buildStockNewsFeedWhereClause(
      stockId,
      feedKind,
      startDate,
      endDate,
      search
    );

    const { rows, total, hasNextPage } =
      await this.stockFeed.queryDedupedCausalityFeed(
        whereClause,
        limit,
        offset,
        includeTotal
      );

    return buildPaginatedResponse(
      rows.map((row) => mapCausalityRowToNewsFeedItem(row)),
      total,
      limit,
      offset,
      hasNextPage
    );
  }

  async getPortfolioNewsFeed(
    portfolioId: number,
    limit = 250,
    offset = 0,
    sectors?: string[],
    sentiments?: string[],
    sourceTypes?: string[]
  ): Promise<PaginatedResponse<NewsFeedItem>> {
    const legacy = await this.portfolioFeed.getPortfolioNewsLegacy(
      portfolioId,
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes
    );
    return {
      ...legacy,
      data: legacy.data.map((row) =>
        mapPortfolioNewsRowToFeedItem(row, portfolioId)
      ),
    };
  }

  async getMarketNewsFeed(
    userId: number,
    countryName?: string,
    limit = 250,
    offset = 0,
    sectors?: string[],
    sentiments?: string[],
    sourceTypes?: string[]
  ): Promise<PaginatedResponse<NewsFeedItem>> {
    const legacy = await this.portfolioFeed.getUserPortfolioNewsLegacy(
      userId,
      countryName,
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes
    );
    return {
      ...legacy,
      data: legacy.data.map((row) => mapPortfolioNewsRowToFeedItem(row, 0)),
    };
  }

  async getPortfolioNewsLegacy(
    portfolioId: number,
    limit = 250,
    offset = 0,
    sectors?: string[],
    sentiments?: string[],
    sourceTypes?: string[]
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    return this.portfolioFeed.getPortfolioNewsLegacy(
      portfolioId,
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes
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
    return this.portfolioFeed.getUserPortfolioNewsLegacy(
      userId,
      countryName,
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes
    );
  }
}

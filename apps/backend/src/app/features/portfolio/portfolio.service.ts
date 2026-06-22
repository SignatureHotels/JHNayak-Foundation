/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * PortfolioService — thin orchestrator / delegator.
 *
 * All business logic has been extracted into focused sub-services under
 * `./sub-services/`. This file only wires them together and re-exposes
 * every method so the existing PortfolioController and other consumers
 * remain fully compatible without any change.
 *
 * Sub-service map:
 *   portfolio-helper.service    → shared DB lookups (market auth, ownership)
 *   portfolio-stocks.service    → portfolio-mode stocks grid
 *   market-stocks.service       → market-mode stocks grid, summaries, watchlist
 *   portfolio-news.service      → news feed (portfolio + market mode)
 *   portfolio-summary.service   → portfolio/AI summaries
 *   portfolio-mutations.service → all writes + ingestion + ticker search
 */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { BaseService } from '../../common/base.service';
import { ConfigService } from '@nestjs/config';
import { QueryEngine } from '../../common/query-engine';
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

import { PortfolioHelperService } from './sub-services/portfolio-helper.service';
import { PortfolioStocksService } from './sub-services/portfolio-stocks.service';
import { MarketStocksService } from './sub-services/market-stocks.service';
import { PortfolioNewsService } from './sub-services/portfolio-news.service';
import { PortfolioSummaryService } from './sub-services/portfolio-summary.service';
import { PortfolioMutationsService } from './sub-services/portfolio-mutations.service';

@Injectable()
export class PortfolioService extends BaseService {
  private readonly logger = new Logger(PortfolioService.name);

  /** Default / shared portfolio id (IDOR guard + write-access logic). */
  static readonly SHARED_PORTFOLIO_ID = 4;

  constructor(
    @Inject('DATABASE_CONNECTION') database: NodePgDatabase,
    // Keep original injections so the DI graph stays intact
    private readonly queryEngine: QueryEngine,
    private readonly configService: ConfigService,
    private readonly supportMailService: SupportMailService,
    // Sub-services
    private readonly helperService: PortfolioHelperService,
    private readonly portfolioStocksService: PortfolioStocksService,
    private readonly marketStocksService: MarketStocksService,
    private readonly portfolioNewsService: PortfolioNewsService,
    private readonly portfolioSummaryService: PortfolioSummaryService,
    private readonly mutationsService: PortfolioMutationsService
  ) {
    super(database);
  }

  // ---------------------------------------------------------------------------
  // Cache / misc helpers (kept for backward compat)
  // ---------------------------------------------------------------------------

  clearUserCache(userId: number): void {
    void userId; // no-op, hook for future cache invalidation
  }

  flushCache(): void {
    this.logger.log('Portfolio cache flush completed (no-op)');
  }

  async ensurePortfolioIngestionAccess(
    portfolioId: number,
    requestingUserId: number,
    role?: string
  ): Promise<void> {
    return this.helperService.assertPortfolioWriteAllowed(
      portfolioId,
      requestingUserId,
      role
    );
  }

  // ---------------------------------------------------------------------------
  // Market tabs
  // ---------------------------------------------------------------------------

  getActiveMarkets(userId: number): Promise<any[]> {
    return this.marketStocksService.getActiveMarkets(userId);
  }

  // ---------------------------------------------------------------------------
  // Portfolio-mode stocks
  // ---------------------------------------------------------------------------

  getPortfolioHoldingsIdentifiers(
    portfolioId: number,
    requestingUserId: number
  ): Promise<{ ticker: string; canonical_ticker: string | null }[]> {
    return this.portfolioStocksService.getPortfolioHoldingsIdentifiers(
      portfolioId,
      requestingUserId
    );
  }

  getPortfolioSoftDeletedHoldingsIdentifiers(
    portfolioId: number,
    requestingUserId: number
  ): Promise<{ ticker: string; canonical_ticker: string | null }[]> {
    return this.portfolioStocksService.getPortfolioSoftDeletedHoldingsIdentifiers(
      portfolioId,
      requestingUserId
    );
  }

  getPortfolioStocksDetails(
    portfolioId: number,
    userId?: number,
    limit?: number,
    offset?: number,
    actionFilter?: string,
    includeSentimentReasons?: boolean,
    sortBy?: string,
    sortOrder?: string,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<any> {
    return this.portfolioStocksService.getPortfolioStocksDetails(
      portfolioId,
      userId,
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

  getPortfolioAlerts(
    portfolioId: number,
    limit?: number,
    offset?: number,
    sectors?: string[],
    sentiments?: string[],
    userId?: number
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    return this.portfolioStocksService.getPortfolioAlerts(
      portfolioId,
      limit,
      offset,
      sectors,
      sentiments,
      userId
    );
  }

  getPortfolioUpcomingEarnings(
    portfolioId: number,
    sectors?: string[],
    sentiments?: string[],
    userId?: number
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    return this.portfolioStocksService.getPortfolioUpcomingEarnings(
      portfolioId,
      sectors,
      sentiments,
      userId
    );
  }

  getPortfolioBenchmarkDrawdownValueTrend(
    portfolioId: number,
    days?: number,
    userId?: number
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    return this.portfolioStocksService.getPortfolioBenchmarkDrawdownValueTrend(
      portfolioId,
      days,
      userId
    );
  }

  getPortfolioStocksEvents(
    portfolioId: number
  ): Promise<PortfolioStocksEvents[]> {
    return this.portfolioStocksService.getPortfolioStocksEvents(portfolioId);
  }

  getStocksMetricsDetails(stockId: number): Promise<StockMetricsDetails[]> {
    return this.portfolioStocksService.getStocksMetricsDetails(stockId);
  }

  getIndustryAverageMetricValues(
    sector: string
  ): Promise<IndustryAverageMetricValues[]> {
    return this.portfolioStocksService.getIndustryAverageMetricValues(sector);
  }

  getStockFlags(stockId: number): Promise<PortfolioStockFlag[]> {
    return this.portfolioStocksService.getStockFlags(stockId);
  }

  getSectorWisePortfolioStocksAllocation(
    portfolioId: number,
    userId?: number
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    return this.portfolioStocksService.getSectorWisePortfolioStocksAllocation(
      portfolioId,
      userId
    );
  }

  // ---------------------------------------------------------------------------
  // Market-mode stocks
  // ---------------------------------------------------------------------------

  getUserStocksDetails(
    userId: number,
    country?: string,
    limit?: number,
    offset?: number,
    actionFilter?: string,
    includeSentimentReasons?: boolean,
    sortBy?: string,
    sortOrder?: string,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<any> {
    return this.marketStocksService.getUserStocksDetails(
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

  getUserPortfolioStocksDetails(
    userId: number,
    country?: string,
    limit?: number,
    offset?: number,
    actionFilter?: string,
    includeSentimentReasons?: boolean,
    sortBy?: string,
    sortOrder?: string,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<any> {
    return this.marketStocksService.getUserPortfolioStocksDetails(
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

  getUserDefaultPortfolioStocksDetails(
    userId: number,
    country?: string,
    limit?: number,
    offset?: number,
    actionFilter?: string,
    includeSentimentReasons?: boolean,
    sortBy?: string,
    sortOrder?: string,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<any> {
    return this.marketStocksService.getUserDefaultPortfolioStocksDetails(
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

  getMarketSummary(
    countryName: string,
    userId?: number
  ): Promise<MarketSummary[]> {
    return this.marketStocksService.getMarketSummary(countryName, userId);
  }

  getMarketAiAnalysis(
    marketName: string,
    userId?: number
  ): Promise<MarketAiAnalysis[]> {
    return this.marketStocksService.getMarketAiAnalysis(marketName, userId);
  }

  getSectorWiseUserStocksAllocation(
    userId: number,
    countryName?: string
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    return this.marketStocksService.getSectorWiseUserStocksAllocation(
      userId,
      countryName
    );
  }

  getUserPortfolioUpcomingEarnings(
    userId: number,
    countryName?: string,
    limit?: number,
    offset?: number,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    return this.marketStocksService.getUserPortfolioUpcomingEarnings(
      userId,
      countryName,
      limit,
      offset,
      sectors,
      sentiments
    );
  }

  getUserPortfolioBenchmarkDrawdownValueTrend(
    userId: number,
    countryName?: string,
    days?: number
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    return this.marketStocksService.getUserPortfolioBenchmarkDrawdownValueTrend(
      userId,
      countryName,
      days
    );
  }

  getUserPortfolioAlerts(
    userId: number,
    countryName?: string,
    limit?: number,
    offset?: number,
    sectors?: string[],
    sentiments?: string[]
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    return this.marketStocksService.getUserPortfolioAlerts(
      userId,
      countryName,
      limit,
      offset,
      sectors,
      sentiments
    );
  }

  getGlobalWatchlist(
    userId: number,
    country?: string
  ): Promise<PortfolioStocksDetails[]> {
    return this.marketStocksService.getGlobalWatchlist(userId, country);
  }

  // ---------------------------------------------------------------------------
  // News
  // ---------------------------------------------------------------------------

  getPortfolioNews(
    portfolioId: number,
    limit?: number,
    offset?: number,
    sectors?: string[],
    sentiments?: string[],
    sourceTypes?: string[]
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    return this.portfolioNewsService.getPortfolioNews(
      portfolioId,
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes
    );
  }

  getUserPortfolioNews(
    userId: number,
    countryName?: string,
    limit?: number,
    offset?: number,
    sectors?: string[],
    sentiments?: string[],
    sourceTypes?: string[]
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    return this.portfolioNewsService.getUserPortfolioNews(
      userId,
      countryName,
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes
    );
  }

  // ---------------------------------------------------------------------------
  // Summaries
  // ---------------------------------------------------------------------------

  getPortfolioSummary(
    portfolioId: number,
    userId?: number
  ): Promise<PortfolioSummary[]> {
    return this.portfolioSummaryService.getPortfolioSummary(portfolioId, userId);
  }

  getPortfolioAiAnalysis(
    portfolioId: number
  ): Promise<PortfolioAiAnalysis[]> {
    return this.portfolioSummaryService.getPortfolioAiAnalysis(portfolioId);
  }

  getUserPortfolios(userId: number): Promise<any[]> {
    return this.portfolioSummaryService.getUserPortfolios(userId);
  }

  // ---------------------------------------------------------------------------
  // Mutations
  // ---------------------------------------------------------------------------

  createPortfolio(
    userId: number,
    name: string,
    requestedBy: string,
    tickers: string[],
    catalogIds?: string[],
    canonicalTickers?: string[]
  ): Promise<any> {
    return this.mutationsService.createPortfolio(
      userId,
      name,
      requestedBy,
      tickers,
      catalogIds,
      canonicalTickers
    );
  }

  updatePortfolio(
    id: number,
    name: string,
    requestedBy: string,
    tickers: string[],
    catalogIds: string[] | undefined,
    canonicalTickers: string[] | undefined,
    requestingUserId: number,
    role?: string
  ): Promise<any> {
    return this.mutationsService.updatePortfolio(
      id,
      name,
      requestedBy,
      tickers,
      catalogIds,
      canonicalTickers,
      requestingUserId,
      role
    );
  }

  addStocksToPortfolio(
    id: number,
    tickers: string[],
    requestedBy: string,
    catalogIds: string[] | undefined,
    canonicalTickers: string[] | undefined,
    requestingUserId: number,
    role?: string
  ): Promise<any> {
    return this.mutationsService.addStocksToPortfolio(
      id,
      tickers,
      requestedBy,
      catalogIds,
      canonicalTickers,
      requestingUserId,
      role
    );
  }

  deletePortfolio(
    id: number,
    requestingUserId: number,
    role?: string
  ): Promise<any> {
    return this.mutationsService.deletePortfolio(id, requestingUserId, role);
  }

  deleteUserPortfolios(userId: number, tx?: any): Promise<void> {
    return this.mutationsService.deleteUserPortfolios(userId, tx);
  }

  updatePortfolioStockQuantity(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockQuantityRequest,
    requestingUserId: number,
    role?: string
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    return this.mutationsService.updatePortfolioStockQuantity(
      portfolioId,
      stockId,
      updateRequest,
      requestingUserId,
      role
    );
  }

  updatePortfolioStockAction(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockActionRequest,
    requestingUserId: number,
    role?: string
  ): Promise<UpdatePortfolioStockActionResponse> {
    return this.mutationsService.updatePortfolioStockAction(
      portfolioId,
      stockId,
      updateRequest,
      requestingUserId,
      role
    );
  }

  updatePortfolioStockPriority(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockPriorityRequest,
    requestingUserId: number,
    role?: string
  ): Promise<UpdatePortfolioStockPriorityResponse> {
    return this.mutationsService.updatePortfolioStockPriority(
      portfolioId,
      stockId,
      updateRequest,
      requestingUserId,
      role
    );
  }

  updateUserStockPriorityGlobal(
    userId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockPriorityRequest
  ): Promise<{ success: boolean; count: number }> {
    return this.mutationsService.updateUserStockPriorityGlobal(
      userId,
      stockId,
      updateRequest
    );
  }

  updateUserStockActionGlobal(
    userId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockActionRequest
  ): Promise<{ success: boolean; count: number }> {
    return this.mutationsService.updateUserStockActionGlobal(
      userId,
      stockId,
      updateRequest
    );
  }

  deleteStockSystemWide(
    stockId: number,
    requestingUserId?: number
  ): Promise<{ success: boolean; count: number }> {
    return this.mutationsService.deleteStockSystemWide(
      stockId,
      requestingUserId
    );
  }

  updateStockActionSystemWide(
    stockId: number,
    updateRequest: UpdatePortfolioStockActionRequest,
    requestingUserId: number
  ): Promise<{ success: boolean; count: number }> {
    return this.mutationsService.updateStockActionSystemWide(
      stockId,
      updateRequest,
      requestingUserId
    );
  }

  // ---------------------------------------------------------------------------
  // Ticker search & ingestion
  // ---------------------------------------------------------------------------

  getTickerSearch(
    query?: string,
    limit?: number,
    offset?: number
  ): Promise<TickerSearch[]> {
    return this.mutationsService.getTickerSearch(query, limit, offset);
  }

  checkTickersExist(
    tickers: string[]
  ): Promise<Record<string, boolean>> {
    return this.mutationsService.checkTickersExist(tickers);
  }

  triggerExternalIngestion(
    tickers: string[] | undefined,
    requestedBy: string,
    portfolioId?: number,
    catalogIds?: string[],
    canonicalTickers?: string[]
  ): Promise<IngestionTriggerResponse> {
    return this.mutationsService.triggerExternalIngestion(
      tickers,
      requestedBy,
      portfolioId,
      catalogIds,
      canonicalTickers
    );
  }

  getExternalIngestionStatus(
    jobId: number
  ): Promise<IngestionStatusResponse> {
    return this.mutationsService.getExternalIngestionStatus(jobId);
  }

  getStockIngestionJobs(
    requestedBy: string,
    limit?: number,
    auditedRequestIds?: number[]
  ): Promise<StockIngestionJobProgress[]> {
    return this.mutationsService.getStockIngestionJobs(
      requestedBy,
      limit,
      auditedRequestIds
    );
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Controller,
  Get,
  Post,
  Param,
  Put,
  Delete,
  Body,
  DefaultValuePipe,
  ParseIntPipe,
  Query,
  Request,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { PortfolioService } from './portfolio.service';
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
  UpdatePortfolioStockQuantityResponse,
  UpdatePortfolioStockActionResponse,
  UpdatePortfolioStockPriorityResponse,
  PortfolioStockFlag,
  PaginatedResponse,
  TickerSearch,
  type UpdatePortfolioStockQuantityRequest,
  type UpdatePortfolioStockActionRequest,
  type CreatePortfolioRequest,
  type UpdatePortfolioRequest,
  type UpdatePortfolioStockPriorityRequest,
  type IngestionTriggerRequest,
  type IngestionTriggerResponse,
  type IngestionStatusResponse,
  type StockIngestionJobProgress,
} from '@ef-workspace/shared-utility';

import { LogMethod } from '../../common/logger';

@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  /**
   * IDOR guard: path `userId` must match JWT `sub`, or caller must be `admin`.
   */
  private assertPortfolioUserIdAccess(
    req: { user?: { sub?: unknown; role?: string } },
    userId: number
  ): void {
    const sub = req.user?.sub;
    if (sub == null) {
      throw new UnauthorizedException('Unauthorized');
    }
    const callerId = Number(sub);
    if (req.user?.role === 'admin' || callerId === userId) {
      return;
    }
    throw new ForbiddenException(
      'You can only access portfolio data for your own account'
    );
  }

  private requireAuthUser(req: {
    user?: { sub?: unknown; role?: string; email?: string };
  }): { sub: number; role?: string; email?: string } {
    const sub = req.user?.sub;
    if (sub == null) {
      throw new UnauthorizedException('Authentication required');
    }
    return {
      sub: Number(sub),
      role: req.user?.role,
      email: req.user?.email,
    };
  }

  @Get('user/:userId')
  async getUserPortfolios(
    @Param('userId', ParseIntPipe) userId: number,
    @Request() req: { user?: { sub?: unknown; role?: string } }
  ): Promise<any[]> {
    this.assertPortfolioUserIdAccess(req, userId);
    return this.portfolioService.getUserPortfolios(userId);
  }

  @Get('active-markets/:userId')
  async getActiveMarkets(
    @Param('userId', ParseIntPipe) userId: number,
    @Request() req: { user?: { sub?: unknown; role?: string } }
  ): Promise<any[]> {
    this.assertPortfolioUserIdAccess(req, userId);
    return this.portfolioService.getActiveMarkets(userId);
  }

  @Get('news/:portfolioId')
  @LogMethod()
  async getPortfolioNews(
    @Param('portfolioId') portfolioId: number,
    @Request() req: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string,
    @Query('source_type_filters') sourceTypeFilters?: string
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sourceTypes = (sourceTypeFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getPortfolioNews(
      portfolioId,
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes
    );
  }

  @Get('sector-wise-allocation/:portfolioId')
  async getSectorWisePortfolioStocksAllocation(
    @Param('portfolioId', ParseIntPipe) portfolioId: number,
    @Request() req: any
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    return this.portfolioService.getSectorWisePortfolioStocksAllocation(
      portfolioId,
      req.user?.sub != null ? Number(req.user.sub) : undefined
    );
  }

  @Get('alerts/:portfolioId')
  async getPortfolioAlerts(
    @Param('portfolioId') portfolioId: number,
    @Request() req: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    const logLabel = `[HTTP ROUTE] GET /portfolio/alerts/${portfolioId}`;
    console.time(logLabel);
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      const res = await this.portfolioService.getPortfolioAlerts(
        portfolioId,
        limit,
        offset,
        sectors,
        sentiments,
        req.user?.sub != null ? Number(req.user.sub) : undefined
      );
      console.timeEnd(logLabel);
      return res;
    } catch (e) {
      console.timeEnd(logLabel);
      throw e;
    }
  }

  @Get('upcoming-earnings/:portfolioId')
  async getPortfolioUpcomingEarnings(
    @Param('portfolioId') portfolioId: number,
    @Request() req: any,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getPortfolioUpcomingEarnings(
      portfolioId,
      sectors,
      sentiments,
      req.user?.sub != null ? Number(req.user.sub) : undefined
    );
  }

  @Get('benchmark-drawdown-trend/:portfolioId')
  async getPortfolioBenchmarkDrawdownValueTrend(
    @Param('portfolioId') portfolioId: number,
    @Request() req: any,
    @Query('days') days?: number
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    return this.portfolioService.getPortfolioBenchmarkDrawdownValueTrend(
      portfolioId,
      days,
      req.user?.sub != null ? Number(req.user.sub) : undefined
    );
  }

  @Get('stocks-details/:portfolioId')
  async getPortfolioStocksDetails(
    @Param('portfolioId') portfolioId: number,
    @Request() req: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('action') action?: string,
    @Query('include_sentiment_reasons') includeSentimentReasons?: string,
    @Query('sort_by') sortBy?: string,
    @Query('sort_order') sortOrder?: string,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string
  ): Promise<any> {
    const logLabel = `[HTTP ROUTE] GET /portfolio/stocks-details/${portfolioId}`;
    console.time(logLabel);
    const includeSr = includeSentimentReasons !== 'false';
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      const res = await this.portfolioService.getPortfolioStocksDetails(
        portfolioId,
        req.user?.sub,
        limit,
        offset,
        action,
        includeSr,
        sortBy,
        sortOrder,
        sectors,
        sentiments
      );
      console.timeEnd(logLabel);
      return res;
    } catch (e) {
      console.timeEnd(logLabel);
      throw e;
    }
  }

  @Get('holdings-identifiers/:portfolioId')
  async getPortfolioHoldingsIdentifiers(
    @Param('portfolioId', ParseIntPipe) portfolioId: number,
    @Request() req: any
  ): Promise<{ ticker: string; canonical_ticker: string | null }[]> {
    if (!req.user?.sub) {
      throw new UnauthorizedException('Authentication required');
    }
    return this.portfolioService.getPortfolioHoldingsIdentifiers(
      portfolioId,
      Number(req.user.sub)
    );
  }

  @Get('user-stocks-details')
  @LogMethod()
  async getPortfolioStocksDetailsUser(
    @Request() req: any,
    @Query('country') country?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('action') action?: string,
    @Query('include_sentiment_reasons') includeSentimentReasons?: string,
    @Query('sort_by') sortBy?: string,
    @Query('sort_order') sortOrder?: string,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string
  ): Promise<any> {
    /** Opt-in: list views use `vw_stocks_details` row sentiment; enrichment adds an extra query. */
    const includeSr = includeSentimentReasons === 'true';
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getUserStocksDetails(
      req.user?.sub,
      country,
      limit,
      offset,
      action,
      includeSr,
      sortBy,
      sortOrder,
      sectors,
      sentiments
    );
  }

  @Get('user-portfolio-stocks-details')
  @LogMethod()
  async getUserPortfolioStocksDetails(
    @Request() req: any,
    @Query('country') country?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('action') action?: string,
    @Query('include_sentiment_reasons') includeSentimentReasons?: string,
    @Query('sort_by') sortBy?: string,
    @Query('sort_order') sortOrder?: string,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string
  ): Promise<any> {
    const includeSr = includeSentimentReasons === 'true';
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getUserPortfolioStocksDetails(
      req.user?.sub,
      country,
      limit,
      offset,
      action,
      includeSr,
      sortBy,
      sortOrder,
      sectors,
      sentiments
    );
  }

  @Get('user-default-portfolio-stocks-details')
  @LogMethod()
  async getUserDefaultPortfolioStocksDetails(
    @Request() req: { user?: { sub?: unknown; role?: string; email?: string } },
    @Query('country') country?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('action') action?: string,
    @Query('include_sentiment_reasons') includeSentimentReasons?: string,
    @Query('sort_by') sortBy?: string,
    @Query('sort_order') sortOrder?: string,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string
  ): Promise<any> {
    const auth = this.requireAuthUser(req);
    const includeSr = includeSentimentReasons === 'true';
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getUserDefaultPortfolioStocksDetails(
      auth.sub,
      country,
      limit,
      offset,
      action,
      includeSr,
      sortBy,
      sortOrder,
      sectors,
      sentiments
    );
  }

  @Get('user-news')
  @LogMethod()
  async getUserPortfolioNews(
    @Request() req: any,
    @Query('country') country?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string,
    @Query('source_type_filters') sourceTypeFilters?: string
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sourceTypes = (sourceTypeFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getUserPortfolioNews(
      req.user.sub,
      country,
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes
    );
  }

  @Get('user-alerts')
  @LogMethod()
  async getUserPortfolioAlerts(
    @Request() req: any,
    @Query('country') country?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getUserPortfolioAlerts(
      req.user.sub,
      country,
      limit,
      offset,
      sectors,
      sentiments
    );
  }

  @Get('user-upcoming-earnings')
  @LogMethod()
  async getUserPortfolioUpcomingEarnings(
    @Request() req: any,
    @Query('country') country?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getUserPortfolioUpcomingEarnings(
      req.user.sub,
      country,
      limit,
      offset,
      sectors,
      sentiments
    );
  }

  @Get('user-sector-wise-allocation')
  @LogMethod()
  async getSectorWiseUserStocksAllocation(
    @Request() req: any,
    @Query('country') country?: string
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    return this.portfolioService.getSectorWiseUserStocksAllocation(
      req.user.sub,
      country
    );
  }

  @Get('user-benchmark-drawdown-trend')
  @LogMethod()
  async getUserPortfolioBenchmarkDrawdownValueTrend(
    @Request() req: any,
    @Query('country') country?: string,
    @Query('days') days?: number
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    return this.portfolioService.getUserPortfolioBenchmarkDrawdownValueTrend(
      req.user.sub,
      country,
      days
    );
  }

  @Get('summary/:portfolioId')
  async getPortfolioSummary(
    @Param('portfolioId') portfolioId: number,
    @Request() req: any
  ): Promise<PortfolioSummary[]> {
    return this.portfolioService.getPortfolioSummary(
      portfolioId,
      req.user?.sub
    );
  }

  @Get('market-summary/:countryName')
  async getMarketSummary(
    @Param('countryName') countryName: string,
    @Request() req: any
  ): Promise<MarketSummary[]> {
    return this.portfolioService.getMarketSummary(countryName, req.user?.sub);
  }

  @Get('ai-analysis/:portfolioId')
  async getPortfolioAiAnalysis(
    @Param('portfolioId') portfolioId: number
  ): Promise<PortfolioAiAnalysis[]> {
    return this.portfolioService.getPortfolioAiAnalysis(portfolioId);
  }

  @Get('market-ai-analysis/:marketName')
  async getMarketAiAnalysis(
    @Param('marketName') marketName: string,
    @Request() req: any
  ): Promise<MarketAiAnalysis[]> {
    return this.portfolioService.getMarketAiAnalysis(marketName, req.user?.sub);
  }

  @Get('stocks-events/:portfolioId')
  async getPortfolioStocksEvents(
    @Param('portfolioId') portfolioId: number
  ): Promise<PortfolioStocksEvents[]> {
    return this.portfolioService.getPortfolioStocksEvents(portfolioId);
  }

  @Get('stocks-metrics-details/:stockId')
  async getStocksMetricsDetails(
    @Param('stockId') stockId: number
  ): Promise<StockMetricsDetails[]> {
    return this.portfolioService.getStocksMetricsDetails(stockId);
  }

  @Get('industry-average-metrics/:sector')
  async getIndustryAverageMetricValues(
    @Param('sector') sector: string
  ): Promise<IndustryAverageMetricValues[]> {
    return this.portfolioService.getIndustryAverageMetricValues(sector);
  }

  @Get('stocks-flags/:stockId')
  async getStockFlags(
    @Param('stockId') stockId: number
  ): Promise<PortfolioStockFlag[]> {
    return this.portfolioService.getStockFlags(stockId);
  }

  @Put('stocks/:portfolioId/:stockId/quantity')
  async updatePortfolioStockQuantity(
    @Param('portfolioId', ParseIntPipe) portfolioId: number,
    @Param('stockId', ParseIntPipe) stockId: number,
    @Body() updateRequest: UpdatePortfolioStockQuantityRequest,
    @Request() req: any
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    const auth = this.requireAuthUser(req);
    return this.portfolioService.updatePortfolioStockQuantity(
      portfolioId,
      stockId,
      updateRequest,
      auth.sub,
      auth.role
    );
  }

  @Put('stocks-action/:portfolioId/:stockId')
  async updatePortfolioStockAction(
    @Param('portfolioId', ParseIntPipe) portfolioId: number,
    @Param('stockId', ParseIntPipe) stockId: number,
    @Body() updateRequest: UpdatePortfolioStockActionRequest,
    @Request() req: { user?: { sub?: unknown; role?: string } }
  ): Promise<UpdatePortfolioStockActionResponse> {
    const auth = this.requireAuthUser(req);
    return this.portfolioService.updatePortfolioStockAction(
      portfolioId,
      stockId,
      updateRequest,
      auth.sub,
      auth.role
    );
  }

  @Post('create')
  async createPortfolio(
    @Body() createRequest: CreatePortfolioRequest,
    @Request() req: { user?: { sub?: unknown; role?: string; email?: string } }
  ): Promise<any> {
    const auth = this.requireAuthUser(req);
    return this.portfolioService.createPortfolio(
      auth.sub,
      createRequest.name,
      auth.email ?? '',
      createRequest.tickers,
      createRequest.catalog_ids,
      createRequest.canonical_tickers
    );
  }

  @Put('edit-portfolio/:id')
  async updatePortfolio(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRequest: UpdatePortfolioRequest,
    @Request() req: { user?: { sub?: unknown; role?: string; email?: string } }
  ): Promise<any> {
    const auth = this.requireAuthUser(req);
    return this.portfolioService.updatePortfolio(
      id,
      updateRequest.name,
      auth.email ?? '',
      updateRequest.tickers,
      updateRequest.catalog_ids,
      updateRequest.canonical_tickers,
      auth.sub,
      auth.role
    );
  }

  @Post('add-stocks/:id')
  async addStocksToPortfolio(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    addRequest: {
      tickers: string[];
      catalog_ids?: string[];
      canonical_tickers?: string[];
    },
    @Request() req: { user?: { sub?: unknown; role?: string; email?: string } }
  ): Promise<any> {
    const auth = this.requireAuthUser(req);
    return this.portfolioService.addStocksToPortfolio(
      id,
      addRequest.tickers,
      auth.email ?? '',
      addRequest.catalog_ids,
      addRequest.canonical_tickers,
      auth.sub,
      auth.role
    );
  }

  @Delete(':id')
  async deletePortfolio(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user?: { sub?: unknown; role?: string } }
  ): Promise<any> {
    const auth = this.requireAuthUser(req);
    return this.portfolioService.deletePortfolio(id, auth.sub, auth.role);
  }

  @Get('global-watchlist/:userId')
  async getGlobalWatchlist(
    @Param('userId', ParseIntPipe) userId: number,
    @Query('country') country: string | undefined,
    @Request() req: { user?: { sub?: unknown; role?: string } }
  ): Promise<PortfolioStocksDetails[]> {
    this.assertPortfolioUserIdAccess(req, userId);
    return this.portfolioService.getGlobalWatchlist(userId, country);
  }

  @Put('stocks-action-global/:userId/:stockId')
  async updatePortfolioStockActionGlobal(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('stockId', ParseIntPipe) stockId: number,
    @Body() updateRequest: UpdatePortfolioStockActionRequest,
    @Request() req: { user?: { sub?: unknown; role?: string } }
  ): Promise<{ success: boolean; count: number }> {
    this.assertPortfolioUserIdAccess(req, userId);
    return this.portfolioService.updateUserStockActionGlobal(
      userId,
      stockId,
      updateRequest
    );
  }

  @Put('stocks-action-system-wide/:stockId')
  async updatePortfolioStockActionSystemWide(
    @Param('stockId', ParseIntPipe) stockId: number,
    @Body() updateRequest: UpdatePortfolioStockActionRequest,
    @Request() req: { user?: { sub?: unknown; role?: string } }
  ): Promise<{ success: boolean; count: number }> {
    const auth = this.requireAuthUser(req);
    if (auth.role !== 'admin') {
      throw new ForbiddenException(
        'Only administrators can perform system-wide stock action updates'
      );
    }
    return this.portfolioService.updateStockActionSystemWide(
      stockId,
      updateRequest,
      auth.sub
    );
  }

  @Get('ticker-search')
  async getTickerSearch(
    @Query('q') q?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number
  ): Promise<TickerSearch[]> {
    return this.portfolioService.getTickerSearch(q, limit, offset);
  }

  @Put('stocks-priority/:portfolioId/:stockId')
  async updatePortfolioStockPriority(
    @Param('portfolioId', ParseIntPipe) portfolioId: number,
    @Param('stockId', ParseIntPipe) stockId: number,
    @Body() updateRequest: UpdatePortfolioStockPriorityRequest,
    @Request() req: { user?: { sub?: unknown; role?: string } }
  ): Promise<UpdatePortfolioStockPriorityResponse> {
    const auth = this.requireAuthUser(req);
    return this.portfolioService.updatePortfolioStockPriority(
      portfolioId,
      stockId,
      updateRequest,
      auth.sub,
      auth.role
    );
  }

  @Put('stocks-priority-global/:userId/:stockId')
  async updatePortfolioStockPriorityGlobal(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('stockId', ParseIntPipe) stockId: number,
    @Body() updateRequest: UpdatePortfolioStockPriorityRequest,
    @Request() req: { user?: { sub?: unknown; role?: string } }
  ): Promise<{ success: boolean; count: number }> {
    this.assertPortfolioUserIdAccess(req, userId);
    return this.portfolioService.updateUserStockPriorityGlobal(
      userId,
      stockId,
      updateRequest
    );
  }

  @Post('ingest')
  async triggerIngestion(
    @Body() body: IngestionTriggerRequest,
    @Request() req: { user?: { sub?: unknown; role?: string; email?: string } }
  ): Promise<IngestionTriggerResponse> {
    const auth = this.requireAuthUser(req);
    const userEmail = auth.email?.trim();
    if (!userEmail) {
      throw new UnauthorizedException(
        'Authenticated user email is required for ingestion'
      );
    }

    const pid = body.portfolio_id;
    if (pid !== undefined && pid !== null && Number.isFinite(Number(pid))) {
      await this.portfolioService.ensurePortfolioIngestionAccess(
        Number(pid),
        auth.sub,
        auth.role
      );
    }

    return this.portfolioService.triggerExternalIngestion(
      body.tickers,
      userEmail,
      body.portfolio_id,
      body.catalog_ids,
      body.canonical_tickers
    );
  }

  @Delete('stocks-system-wide/:stockId')
  async deleteSystemWideStock(
    @Param('stockId', ParseIntPipe) stockId: number,
    @Request() req: { user?: { sub?: unknown; role?: string } }
  ): Promise<{ success: boolean; count: number }> {
    const auth = this.requireAuthUser(req);
    if (auth.role !== 'admin') {
      throw new ForbiddenException(
        'Only administrators can perform system-wide deletions'
      );
    }
    return this.portfolioService.deleteStockSystemWide(stockId, auth.sub);
  }

  @Post('check-existence')
  async checkTickersExist(
    @Body('tickers') tickers: string[],
    @Request() req: { user?: { sub?: unknown } }
  ): Promise<Record<string, boolean>> {
    this.requireAuthUser(req);
    return this.portfolioService.checkTickersExist(tickers);
  }

  @Get('ingest/status/:jobId')
  async getIngestionStatus(
    @Param('jobId', ParseIntPipe) jobId: number
  ): Promise<IngestionStatusResponse> {
    return this.portfolioService.getExternalIngestionStatus(jobId);
  }

  @Get('ingest/jobs')
  async getStockIngestionJobs(
    @Request() req: any,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
    @Query('audited_request_ids') auditedRequestIds?: string
  ): Promise<StockIngestionJobProgress[]> {
    const userEmail = req.user?.email;

    if (!userEmail) {
      throw new UnauthorizedException('User email not found in request');
    }

    const auditIds = (auditedRequestIds || '')
      .split(',')
      .map((id) => Number(id.trim()))
      .filter((id) => Number.isFinite(id) && id > 0);

    return this.portfolioService.getStockIngestionJobs(
      userEmail,
      limit,
      auditIds
    );
  }

  @Delete('cache/flush')
  async flushCache(
    @Request() req: { user?: { sub?: unknown; role?: string } }
  ): Promise<{ success: boolean }> {
    const auth = this.requireAuthUser(req);
    if (auth.role !== 'admin') {
      throw new ForbiddenException(
        'Only administrators can flush the portfolio cache'
      );
    }
    this.portfolioService.flushCache();
    return { success: true };
  }
}

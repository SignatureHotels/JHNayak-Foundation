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
  constructor(private readonly portfolioService: PortfolioService) { }

  @Get('user/:userId')
  async getUserPortfolios(
    @Param('userId', ParseIntPipe) userId: number
  ): Promise<any[]> {
    return this.portfolioService.getUserPortfolios(userId);
  }

  @Get('active-markets/:userId')
  async getActiveMarkets(
    @Param('userId', ParseIntPipe) userId: number
  ): Promise<any[]> {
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
    @Query('sentiment_filters') sentimentFilters?: string
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    const sectors = (sectorFilters || '').split(',').map((s) => s.trim()).filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getPortfolioNews(
      portfolioId,
      limit,
      offset,
      sectors,
      sentiments,
      req.user?.sub != null ? Number(req.user.sub) : undefined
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
    const sectors = (sectorFilters || '').split(',').map((s) => s.trim()).filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getPortfolioAlerts(
      portfolioId,
      limit,
      offset,
      sectors,
      sentiments,
      req.user?.sub != null ? Number(req.user.sub) : undefined
    );
  }

  @Get('upcoming-earnings/:portfolioId')
  async getPortfolioUpcomingEarnings(
    @Param('portfolioId') portfolioId: number,
    @Request() req: any,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    const sectors = (sectorFilters || '').split(',').map((s) => s.trim()).filter(Boolean);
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
    const includeSr = includeSentimentReasons !== 'false';
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getPortfolioStocksDetails(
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

  @Get('deleted-holdings-identifiers/:portfolioId')
  async getPortfolioSoftDeletedHoldingsIdentifiers(
    @Param('portfolioId', ParseIntPipe) portfolioId: number,
    @Request() req: any
  ): Promise<{ ticker: string; canonical_ticker: string | null }[]> {
    if (!req.user?.sub) {
      throw new UnauthorizedException('Authentication required');
    }
    return this.portfolioService.getPortfolioSoftDeletedHoldingsIdentifiers(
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

  @Get('user-news')
  @LogMethod()
  async getUserPortfolioNews(
    @Request() req: any,
    @Query('country') country?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    const sectors = (sectorFilters || '').split(',').map((s) => s.trim()).filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.portfolioService.getUserPortfolioNews(
      req.user.sub,
      country,
      limit,
      offset,
      sectors,
      sentiments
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
    const sectors = (sectorFilters || '').split(',').map((s) => s.trim()).filter(Boolean);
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
    const sectors = (sectorFilters || '').split(',').map((s) => s.trim()).filter(Boolean);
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
    return this.portfolioService.getSectorWiseUserStocksAllocation(req.user.sub, country);
  }

  @Get('user-benchmark-drawdown-trend')
  @LogMethod()
  async getUserPortfolioBenchmarkDrawdownValueTrend(
    @Request() req: any,
    @Query('country') country?: string,
    @Query('days') days?: number
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    return this.portfolioService.getUserPortfolioBenchmarkDrawdownValueTrend(req.user.sub, country, days);
  }

  @Get('summary/:portfolioId')
  async getPortfolioSummary(
    @Param('portfolioId') portfolioId: number,
    @Request() req: any
  ): Promise<PortfolioSummary[]> {
    return this.portfolioService.getPortfolioSummary(portfolioId, req.user?.sub);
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
    if (!req.user?.sub) {
      throw new UnauthorizedException('Authentication required');
    }
    return this.portfolioService.updatePortfolioStockQuantity(
      portfolioId,
      stockId,
      updateRequest,
      Number(req.user.sub)
    );
  }

  @Put('stocks-action/:portfolioId/:stockId')
  async updatePortfolioStockAction(
    @Param('portfolioId', ParseIntPipe) portfolioId: number,
    @Param('stockId', ParseIntPipe) stockId: number,
    @Body() updateRequest: UpdatePortfolioStockActionRequest
  ): Promise<UpdatePortfolioStockActionResponse> {
    return this.portfolioService.updatePortfolioStockAction(
      portfolioId,
      stockId,
      updateRequest
    );
  }

  @Post('create')
  async createPortfolio(
    @Body() createRequest: CreatePortfolioRequest,
    @Request() req: any
  ): Promise<any> {
    return this.portfolioService.createPortfolio(
      req.user.sub,
      createRequest.name,
      req.user?.email,
      createRequest.tickers,
      createRequest.catalog_ids,
      createRequest.canonical_tickers
    );
  }

  @Put('edit-portfolio/:id')
  async updatePortfolio(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRequest: UpdatePortfolioRequest,
    @Request() req: any
  ): Promise<any> {
    return this.portfolioService.updatePortfolio(
      id,
      updateRequest.name,
      req.user?.email,
      updateRequest.tickers,
      updateRequest.catalog_ids,
      updateRequest.canonical_tickers
    );
  }

  @Post('add-stocks/:id')
  async addStocksToPortfolio(
    @Param('id', ParseIntPipe) id: number,
    @Body() addRequest: { tickers: string[]; catalog_ids?: string[]; canonical_tickers?: string[] },
    @Request() req: any
  ): Promise<any> {
    return this.portfolioService.addStocksToPortfolio(
      id,
      addRequest.tickers,
      req.user?.email,
      addRequest.catalog_ids,
      addRequest.canonical_tickers
    );
  }

  @Delete(':id')
  async deletePortfolio(
    @Param('id', ParseIntPipe) id: number
  ): Promise<any> {
    return this.portfolioService.deletePortfolio(id);
  }

  @Get('global-watchlist/:userId')
  async getGlobalWatchlist(
    @Param('userId', ParseIntPipe) userId: number,
    @Query('country') country?: string
  ): Promise<PortfolioStocksDetails[]> {
    return this.portfolioService.getGlobalWatchlist(userId, country);
  }

  @Put('stocks-action-global/:userId/:stockId')
  async updatePortfolioStockActionGlobal(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('stockId', ParseIntPipe) stockId: number,
    @Body() updateRequest: UpdatePortfolioStockActionRequest
  ): Promise<{ success: boolean; count: number }> {
    return this.portfolioService.updateUserStockActionGlobal(
      userId,
      stockId,
      updateRequest
    );
  }

  @Put('stocks-action-system-wide/:stockId')
  async updatePortfolioStockActionSystemWide(
    @Param('stockId', ParseIntPipe) stockId: number,
    @Body() updateRequest: UpdatePortfolioStockActionRequest
  ): Promise<{ success: boolean; count: number }> {
    return this.portfolioService.updateStockActionSystemWide(
      stockId,
      updateRequest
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
    @Body() updateRequest: UpdatePortfolioStockPriorityRequest
  ): Promise<UpdatePortfolioStockPriorityResponse> {
    return this.portfolioService.updatePortfolioStockPriority(
      portfolioId,
      stockId,
      updateRequest
    );
  }

  @Put('stocks-priority-global/:userId/:stockId')
  async updatePortfolioStockPriorityGlobal(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('stockId', ParseIntPipe) stockId: number,
    @Body() updateRequest: UpdatePortfolioStockPriorityRequest
  ): Promise<{ success: boolean; count: number }> {
    return this.portfolioService.updateUserStockPriorityGlobal(
      userId,
      stockId,
      updateRequest
    );
  }

  @Post('ingest')
  async triggerIngestion(
    @Body() body: IngestionTriggerRequest,
    @Request() req: any
  ): Promise<IngestionTriggerResponse> {
    const userEmail = req.user?.email || body.requested_by;

    if (!userEmail) {
      throw new UnauthorizedException('User email not found in request');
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
    @Request() req: any
  ): Promise<{ success: boolean; count: number }> {
    if (req.user?.role !== 'admin') {
      throw new ForbiddenException('Only administrators can perform system-wide deletions');
    }
    return this.portfolioService.deleteStockSystemWide(stockId);
  }

  @Post('check-existence')
  async checkTickersExist(
    @Body('tickers') tickers: string[]
  ): Promise<Record<string, boolean>> {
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
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number
  ): Promise<StockIngestionJobProgress[]> {
    const userEmail = req.user?.email;

    if (!userEmail) {
      throw new UnauthorizedException('User email not found in request');
    }

    return this.portfolioService.getStockIngestionJobs(userEmail, limit);
  }

  @Delete('cache/flush')
  async flushCache(): Promise<{ success: boolean }> {
    this.portfolioService.flushCache();
    return { success: true };
  }
}

import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { InsightsService } from './insights.service';
import {
  StocksIndicators,
  InstrumentPrices,
  ForexRates,
  BenchmarkHistory,
  InstrumentCorrelationMatrixLatest,
  StockVsBenchmarkVolatility,
  StocksUpcomingEvents,
  StocksDriverAnalysis,
  StocksInsightsAiSummary,
  StocksDetails,
  StocksEvents,
  StocksPriceVolatility,
  PaginatedResponse,
  PortfolioStocksMarketAlerts,
  PortfolioStocksMarketNews,
  StocksMarketAlerts,
  StockCausalityNewsFeed,
} from '@ef-workspace/shared-utility';

@Controller('insights')
export class InsightsController {
  constructor(private readonly insightsService: InsightsService) { }

  @Get('stocks-indicators/:stockId')
  async getStocksIndicators(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksIndicators[]> {
    return this.insightsService.getStocksIndicators(stockId);
  }

  @Get('instrument-prices/:instrumentId')
  async getInstrumentPrices(
    @Param('instrumentId', ParseIntPipe) instrumentId: number
  ): Promise<InstrumentPrices[]> {
    return this.insightsService.getInstrumentPrices(instrumentId);
  }

  @Get('forex-rates')
  async getForexRates(): Promise<ForexRates[]> {
    return this.insightsService.getForexRates();
  }

  @Get('benchmark-history/:benchmarkId')
  async getBenchmarkHistory(
    @Param('benchmarkId', ParseIntPipe) benchmarkId: number
  ): Promise<BenchmarkHistory[]> {
    return this.insightsService.getBenchmarkHistory(benchmarkId);
  }

  @Get('instrument-correlation-matrix-latest')
  async getInstrumentCorrelationMatrixLatest(
    @Query('ticker') ticker?: string
  ): Promise<InstrumentCorrelationMatrixLatest[]> {
    return this.insightsService.getInstrumentCorrelationMatrixLatest(ticker);
  }

  @Get('stock-vs-benchmark-volatility/:stockId')
  async getStockVsBenchmarkVolatility(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StockVsBenchmarkVolatility[]> {
    return this.insightsService.getStockVsBenchmarkVolatility(stockId);
  }

  @Get('stocks-upcoming-events/:stockId')
  async getStocksUpcomingEvents(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksUpcomingEvents[]> {
    return this.insightsService.getStocksUpcomingEvents(stockId);
  }

  @Get('stocks-driver-analysis/:stockId')
  async getStocksDriverAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksDriverAnalysis[]> {
    return this.insightsService.getStocksDriverAnalysis(stockId);
  }

  @Get('stocks-insights-ai-summary/:stockId')
  async getStocksInsightsAiSummary(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksInsightsAiSummary | null> {
    return this.insightsService.getStocksInsightsAiSummary(stockId);
  }

  @Get('stocks-details/:ticker')
  async getStocksDetails(
    @Param('ticker') ticker: string
  ): Promise<StocksDetails | null> {
    return this.insightsService.getStocksDetails(ticker);
  }

  @Get('stocks-events/:stockId')
  async getStocksEvents(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksEvents[]> {
    return this.insightsService.getStocksEvents(stockId);
  }

  @Get('stock-causality-news-feed/:stockId')
  async getStockCausalityNewsFeed(
    @Param('stockId', ParseIntPipe) stockId: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('tab') tab?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('includeTotal') includeTotal?: string
  ): Promise<PaginatedResponse<StockCausalityNewsFeed>> {
    const shouldIncludeTotal = includeTotal !== 'false';
    return this.insightsService.getStockCausalityNewsFeed(
      stockId,
      limit,
      offset,
      tab,
      startDate,
      endDate,
      shouldIncludeTotal
    );
  }

  @Get('stock-chart-metadata/:ticker')
  async getStockChartMetadata(
    @Param('ticker') ticker: string
  ) {
    return this.insightsService.getStockChartMetadata(ticker);
  }

  @Get('realtime-price')
  async getRealTimePrice(
    @Query('symbols') symbols: string
  ) {
    return this.insightsService.getRealTimePrices(symbols);
  }

  @Get('historical-price-eod')
  async getHistoricalPriceEod(
    @Query('symbols') symbols: string,
    @Query('days') days?: string
  ) {
    const daysNumber = days ? parseInt(days, 10) : undefined;
    return this.insightsService.getHistoricalPriceEod(symbols, daysNumber);
  }

  @Get('stocks-price-volatility/:stockId')
  async getStocksPriceVolatility(
    @Param('stockId', ParseIntPipe) stockId: number,
    @Query('period') period?: string
  ): Promise<StocksPriceVolatility[]> {
    return this.insightsService.getStocksPriceVolatility(stockId, period);
  }

  @Get('instrument-price-volatility/:instrumentId')
  async getInstrumentPriceVolatility(
    @Param('instrumentId', ParseIntPipe) instrumentId: number,
    @Query('period') period?: string
  ) {
    return this.insightsService.getInstrumentPriceVolatility(
      instrumentId,
      period
    );
  }

  @Get('alerts/:stockId')
  async getStocksAlerts(
    @Param('stockId', ParseIntPipe) stockId: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    return this.insightsService.getStocksAlerts(stockId, limit, offset);
  }

  @Get('news/:stockId')
  async getStocksNews(
    @Param('stockId', ParseIntPipe) stockId: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    return this.insightsService.getStocksNews(stockId, limit, offset);
  }

  @Get('stocks-market-alerts/:stockId')
  async getStocksMarketAlerts(
    @Param('stockId', ParseIntPipe) stockId: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('alertType') alertType?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('excludeAlertTypes') excludeAlertTypes?: string
  ): Promise<PaginatedResponse<StocksMarketAlerts>> {
    const types = alertType ? [alertType] : undefined;
    const excludedTypes = excludeAlertTypes
      ? excludeAlertTypes
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : undefined;
    return this.insightsService.getStocksMarketAlerts(
      stockId,
      limit,
      offset,
      types,
      startDate,
      endDate,
      excludedTypes
    );
  }

  @Get('technical-indicator/rsi')
  async getTechnicalIndicatorRSI(
    @Query('symbol') symbol: string,
    @Query('timeframe') timeframe?: string,
    @Query('period') period?: string
  ) {
    const periodNumber = period ? parseInt(period, 10) : undefined;
    return this.insightsService.getTechnicalIndicatorRSI(
      symbol,
      timeframe,
      periodNumber
    );
  }

  @Get('after-market/:stockId')
  async getAfterMarketData(
    @Param('stockId', ParseIntPipe) stockId: number
  ) {
    return this.insightsService.getAfterMarketData(stockId);
  }
}

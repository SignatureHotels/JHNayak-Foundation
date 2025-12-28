import {
  Controller,
  Get,
  Param,
  Put,
  Body,
  ParseIntPipe,
  Query,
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
  PortfolioAiAnalysis,
  PortfolioStocksEvents,
  StockMetricsDetails,
  IndustryAverageMetricValues,
  UpdatePortfolioStockQuantityResponse,
  PortfolioStockFlag,
  PaginatedResponse,
  type UpdatePortfolioStockQuantityRequest,
} from '@ef-workspace/shared-utility';

import { LogMethod } from '../../common/logger';

@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Get('user/:userId')
  async getUserPortfolios(
    @Param('userId', ParseIntPipe) userId: number
  ): Promise<any[]> {
    return this.portfolioService.getUserPortfolios(userId);
  }

  @Get('news/:portfolioId')
  @LogMethod()
  async getPortfolioNews(
    @Param('portfolioId') portfolioId: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    return this.portfolioService.getPortfolioNews(portfolioId, limit, offset);
  }

  @Get('sector-wise-allocation/:portfolioId')
  async getSectorWisePortfolioStocksAllocation(
    @Param('portfolioId') portfolioId: number
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    return this.portfolioService.getSectorWisePortfolioStocksAllocation(
      portfolioId
    );
  }

  @Get('alerts/:portfolioId')
  async getPortfolioAlerts(
    @Param('portfolioId') portfolioId: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    return this.portfolioService.getPortfolioAlerts(portfolioId, limit, offset);
  }

  @Get('upcoming-earnings/:portfolioId')
  async getPortfolioUpcomingEarnings(
    @Param('portfolioId') portfolioId: number
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    return this.portfolioService.getPortfolioUpcomingEarnings(portfolioId);
  }

  @Get('benchmark-drawdown-trend/:portfolioId')
  async getPortfolioBenchmarkDrawdownValueTrend(
    @Param('portfolioId') portfolioId: number,
    @Query('days') days?: number
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    return this.portfolioService.getPortfolioBenchmarkDrawdownValueTrend(
      portfolioId,
      days
    );
  }

  @Get('stocks-details/:portfolioId')
  async getPortfolioStocksDetails(
    @Param('portfolioId') portfolioId: number
  ): Promise<PortfolioStocksDetails[]> {
    return this.portfolioService.getPortfolioStocksDetails(portfolioId);
  }

  @Get('summary/:portfolioId')
  async getPortfolioSummary(
    @Param('portfolioId') portfolioId: number
  ): Promise<PortfolioSummary[]> {
    return this.portfolioService.getPortfolioSummary(portfolioId);
  }

  @Get('ai-analysis/:portfolioId')
  async getPortfolioAiAnalysis(
    @Param('portfolioId') portfolioId: number
  ): Promise<PortfolioAiAnalysis[]> {
    return this.portfolioService.getPortfolioAiAnalysis(portfolioId);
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
    @Body() updateRequest: UpdatePortfolioStockQuantityRequest
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    return this.portfolioService.updatePortfolioStockQuantity(
      portfolioId,
      stockId,
      updateRequest
    );
  }
}

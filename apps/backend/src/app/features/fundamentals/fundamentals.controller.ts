import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { FundamentalsService } from './fundamentals.service';
import {
  StocksFundamentalsValuation,
  StocksFundamentalsCashflow,
  StocksFundamentalsMarginGrowth,
  StocksFundamentalsBalance,
  StocksPriceTrendAnalysis,
  StocksValuationTrendAnalysis,
  StocksRevenueTrendAnalysis,
} from '@ef-workspace/shared-utility';

@Controller('fundamentals')
export class FundamentalsController {
  constructor(private readonly fundamentalsService: FundamentalsService) {}

  @Get('valuation/:stockId')
  async getStocksFundamentalsValuation(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksFundamentalsValuation[]> {
    return this.fundamentalsService.getStocksFundamentalsValuation(stockId);
  }

  @Get('cashflow/:stockId')
  async getStocksFundamentalsCashflow(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksFundamentalsCashflow[]> {
    return this.fundamentalsService.getStocksFundamentalsCashflow(stockId);
  }

  @Get('margin-growth/:stockId')
  async getStocksFundamentalsMarginGrowth(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksFundamentalsMarginGrowth[]> {
    return this.fundamentalsService.getStocksFundamentalsMarginGrowth(stockId);
  }

  @Get('balance/:stockId')
  async getStocksFundamentalsBalance(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksFundamentalsBalance[]> {
    return this.fundamentalsService.getStocksFundamentalsBalance(stockId);
  }

  @Get('price-trend-analysis/:stockId')
  async getStocksPriceTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksPriceTrendAnalysis[]> {
    return this.fundamentalsService.getStocksPriceTrendAnalysis(stockId);
  }

  @Get('valuation-trend-analysis/:stockId')
  async getStocksValuationTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksValuationTrendAnalysis[]> {
    return this.fundamentalsService.getStocksValuationTrendAnalysis(stockId);
  }

  @Get('revenue-trend-analysis/:stockId')
  async getStocksRevenueTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksRevenueTrendAnalysis[]> {
    return this.fundamentalsService.getStocksRevenueTrendAnalysis(stockId);
  }
}


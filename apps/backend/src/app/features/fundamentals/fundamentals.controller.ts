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
  StocksSharesOutstandingTrendAnalysis,
  StocksRatiosTrendAnalysis,
  StocksDividendTrendAnalysis,
  StocksEarningsOutlook,
  CompanyInsiderTrading,
  CompanyProfile,
  StocksFundamentalsAiAnalysis,
  StocksPriceToEarningTrendAnalysis,
  StocksRevenueBySegmentTrendAnalysis,
  StocksFreeCashFlowTrendAnalysis,
  StocksEbitdaTrendAnalysis,
  StocksNetIncomeTrendAnalysis,
  StocksEpsTrendAnalysis,
  StocksCashDebtTrendAnalysis,
  StocksReturnOfCapitalTrendAnalysis,
  StocksPriceDataLatest,
  StocksFundingSourcesAnalysis,
} from '@ef-workspace/shared-utility';

@Controller('fundamentals')
export class FundamentalsController {
  constructor(private readonly fundamentalsService: FundamentalsService) { }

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

  @Get('shares-outstanding-trend-analysis/:stockId')
  async getStocksSharesOutstandingTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksSharesOutstandingTrendAnalysis[]> {
    return this.fundamentalsService.getStocksSharesOutstandingTrendAnalysis(stockId);
  }

  @Get('ratios-trend-analysis/:stockId')
  async getStocksRatiosTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksRatiosTrendAnalysis[]> {
    return this.fundamentalsService.getStocksRatiosTrendAnalysis(stockId);
  }

  @Get('dividend-trend-analysis/:stockId')
  async getStocksDividendTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksDividendTrendAnalysis[]> {
    return this.fundamentalsService.getStocksDividendTrendAnalysis(stockId);
  }

  @Get('earnings-outlook/:stockId')
  async getStocksEarningsOutlook(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksEarningsOutlook[]> {
    return this.fundamentalsService.getStocksEarningsOutlook(stockId);
  }

  @Get('insider-trading/:stockId')
  async getCompanyInsiderTrading(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<CompanyInsiderTrading[]> {
    return this.fundamentalsService.getCompanyInsiderTrading(stockId);
  }

  @Get('company-profile/:stockId')
  async getCompanyProfile(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<CompanyProfile | null> {
    return this.fundamentalsService.getCompanyProfile(stockId);
  }

  @Get('ai-analysis/:stockId')
  async getStocksFundamentalsAiAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksFundamentalsAiAnalysis[]> {
    return this.fundamentalsService.getStocksFundamentalsAiAnalysis(stockId);
  }

  @Get('price-to-earning-trend-analysis/:stockId')
  async getStocksPriceToEarningTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksPriceToEarningTrendAnalysis[]> {
    return this.fundamentalsService.getStocksPriceToEarningTrendAnalysis(stockId);
  }

  @Get('revenue-by-segment-trend-analysis/:stockId')
  async getStocksRevenueBySegmentTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksRevenueBySegmentTrendAnalysis[]> {
    return this.fundamentalsService.getStocksRevenueBySegmentTrendAnalysis(stockId);
  }

  @Get('free-cash-flow-trend-analysis/:stockId')
  async getStocksFreeCashFlowTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksFreeCashFlowTrendAnalysis[]> {
    return this.fundamentalsService.getStocksFreeCashFlowTrendAnalysis(stockId);
  }

  @Get('ebitda-trend-analysis/:stockId')
  async getStocksEbitdaTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksEbitdaTrendAnalysis[]> {
    return this.fundamentalsService.getStocksEbitdaTrendAnalysis(stockId);
  }

  @Get('net-income-trend-analysis/:stockId')
  async getStocksNetIncomeTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksNetIncomeTrendAnalysis[]> {
    return this.fundamentalsService.getStocksNetIncomeTrendAnalysis(stockId);
  }

  @Get('eps-trend-analysis/:stockId')
  async getStocksEpsTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksEpsTrendAnalysis[]> {
    return this.fundamentalsService.getStocksEpsTrendAnalysis(stockId);
  }

  @Get('cash-debt-trend-analysis/:stockId')
  async getStocksCashDebtTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksCashDebtTrendAnalysis[]> {
    return this.fundamentalsService.getStocksCashDebtTrendAnalysis(stockId);
  }

  @Get('return-of-capital-trend-analysis/:stockId')
  async getStocksReturnOfCapitalTrendAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksReturnOfCapitalTrendAnalysis[]> {
    return this.fundamentalsService.getStocksReturnOfCapitalTrendAnalysis(stockId);
  }

  @Get('price-data-latest/:stockId')
  async getStocksPriceDataLatest(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksPriceDataLatest | null> {
    return this.fundamentalsService.getStocksPriceDataLatest(stockId);
  }

  @Get('funding-sources-analysis/:stockId')
  async getStocksFundingSourcesAnalysis(
    @Param('stockId', ParseIntPipe) stockId: number
  ): Promise<StocksFundingSourcesAnalysis[]> {
    return this.fundamentalsService.getStocksFundingSourcesAnalysis(stockId);
  }
}


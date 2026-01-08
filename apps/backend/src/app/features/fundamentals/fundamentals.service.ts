import { BadRequestException, Injectable } from '@nestjs/common';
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
import { SCHEMA_NAMES, VIEW_NAMES } from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';
import { sql } from 'drizzle-orm';

@Injectable()
export class FundamentalsService {
  constructor(private readonly queryEngine: QueryEngine) { }

  private checkStockId(stockId: number) {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }
  }

  async getStocksFundamentalsValuation(
    stockId: number
  ): Promise<StocksFundamentalsValuation[]> {
    this.checkStockId(stockId);

    const valuationData = await this.queryEngine
      .executeSql<StocksFundamentalsValuation>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FUNDAMENTALS_VALUATION
      )} WHERE stock_id = ${stockId} ORDER BY metric_type`;

    return valuationData.rows;
  }

  async getStocksFundamentalsCashflow(
    stockId: number
  ): Promise<StocksFundamentalsCashflow[]> {
    this.checkStockId(stockId);

    const cashflowData = await this.queryEngine
      .executeSql<StocksFundamentalsCashflow>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FUNDAMENTALS_CASHFLOW
      )} WHERE stock_id = ${stockId} ORDER BY metric_type`;

    return cashflowData.rows;
  }

  async getStocksFundamentalsMarginGrowth(
    stockId: number
  ): Promise<StocksFundamentalsMarginGrowth[]> {
    this.checkStockId(stockId);

    const marginGrowthData = await this.queryEngine
      .executeSql<StocksFundamentalsMarginGrowth>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FUNDAMENTALS_MARGIN_GROWTH
      )} WHERE stock_id = ${stockId} ORDER BY metric_type`;

    return marginGrowthData.rows;
  }

  async getStocksFundamentalsBalance(
    stockId: number
  ): Promise<StocksFundamentalsBalance[]> {
    this.checkStockId(stockId);

    const balanceData = await this.queryEngine
      .executeSql<StocksFundamentalsBalance>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FUNDAMENTALS_BALANCE
      )} WHERE stock_id = ${stockId} ORDER BY metric_type`;

    return balanceData.rows;
  }

  async getStocksPriceTrendAnalysis(
    stockId: number
  ): Promise<StocksPriceTrendAnalysis[]> {
    this.checkStockId(stockId);

    const priceTrendData = await this.queryEngine
      .executeSql<StocksPriceTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return priceTrendData.rows;
  }

  async getStocksValuationTrendAnalysis(
    stockId: number
  ): Promise<StocksValuationTrendAnalysis[]> {
    this.checkStockId(stockId);

    const valuationTrendData = await this.queryEngine
      .executeSql<StocksValuationTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_VALUATION_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return valuationTrendData.rows;
  }

  async getStocksRevenueTrendAnalysis(
    stockId: number
  ): Promise<StocksRevenueTrendAnalysis[]> {
    this.checkStockId(stockId);

    const revenueTrendData = await this.queryEngine
      .executeSql<StocksRevenueTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_REVENUE_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return revenueTrendData.rows;
  }

  async getStocksSharesOutstandingTrendAnalysis(
    stockId: number
  ): Promise<StocksSharesOutstandingTrendAnalysis[]> {
    this.checkStockId(stockId);

    const sharesOutstandingTrendData = await this.queryEngine
      .executeSql<StocksSharesOutstandingTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_SHARES_OUTSTANDING_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return sharesOutstandingTrendData.rows;
  }

  async getStocksRatiosTrendAnalysis(
    stockId: number
  ): Promise<StocksRatiosTrendAnalysis[]> {
    this.checkStockId(stockId);

    const ratiosTrendData = await this.queryEngine
      .executeSql<StocksRatiosTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_RATIOS_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return ratiosTrendData.rows;
  }

  async getStocksDividendTrendAnalysis(
    stockId: number
  ): Promise<StocksDividendTrendAnalysis[]> {
    this.checkStockId(stockId);

    const dividendTrendData = await this.queryEngine
      .executeSql<StocksDividendTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DIVIDEND_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return dividendTrendData.rows;
  }

  async getStocksEarningsOutlook(
    stockId: number
  ): Promise<StocksEarningsOutlook[]> {
    this.checkStockId(stockId);

    const earningsOutlookData = await this.queryEngine
      .executeSql<StocksEarningsOutlook>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_EARNINGS_OUTLOOK
      )} WHERE stock_id = ${stockId} ORDER BY period, recorded_at DESC`;

    return earningsOutlookData.rows;
  }

  async getCompanyInsiderTrading(
    stockId: number
  ): Promise<CompanyInsiderTrading[]> {
    this.checkStockId(stockId);

    const insiderTradingData = await this.queryEngine
      .executeSql<CompanyInsiderTrading>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_COMPANY_INSIDER_TRADING
      )} WHERE stock_id = ${stockId} ORDER BY trade_date DESC, insider_name`;

    return insiderTradingData.rows;
  }

  async getCompanyProfile(stockId: number): Promise<CompanyProfile | null> {
    this.checkStockId(stockId);

    const companyProfileData = await this.queryEngine
      .executeSql<CompanyProfile>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_COMPANY_PROFILE
      )} WHERE stock_id = ${stockId} ORDER BY recorded_at DESC LIMIT 1`;

    return companyProfileData.rows[0] || null;
  }

  async getStocksFundamentalsAiAnalysis(
    stockId: number
  ): Promise<StocksFundamentalsAiAnalysis[]> {
    this.checkStockId(stockId);

    const aiAnalysisData = await this.queryEngine
      .executeSql<StocksFundamentalsAiAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FUNDAMENTALS_AI_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY generated_at DESC, analysis_type`;

    return aiAnalysisData.rows;
  }

  async getStocksPriceToEarningTrendAnalysis(
    stockId: number
  ): Promise<StocksPriceToEarningTrendAnalysis[]> {
    this.checkStockId(stockId);

    const priceToEarningTrendData = await this.queryEngine
      .executeSql<StocksPriceToEarningTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_TO_EARNING_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return priceToEarningTrendData.rows;
  }

  async getStocksRevenueBySegmentTrendAnalysis(
    stockId: number
  ): Promise<StocksRevenueBySegmentTrendAnalysis[]> {
    this.checkStockId(stockId);

    const revenueBySegmentTrendData = await this.queryEngine
      .executeSql<StocksRevenueBySegmentTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_REVENUE_BY_SEGMENT_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, revenue_segment`;

    return revenueBySegmentTrendData.rows;
  }

  async getStocksFreeCashFlowTrendAnalysis(
    stockId: number
  ): Promise<StocksFreeCashFlowTrendAnalysis[]> {
    this.checkStockId(stockId);

    const freeCashFlowTrendData = await this.queryEngine
      .executeSql<StocksFreeCashFlowTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FREE_CASH_FLOW_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return freeCashFlowTrendData.rows;
  }

  async getStocksEbitdaTrendAnalysis(
    stockId: number
  ): Promise<StocksEbitdaTrendAnalysis[]> {
    this.checkStockId(stockId);

    const ebitdaTrendData = await this.queryEngine
      .executeSql<StocksEbitdaTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_EBITDA_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return ebitdaTrendData.rows;
  }

  async getStocksNetIncomeTrendAnalysis(
    stockId: number
  ): Promise<StocksNetIncomeTrendAnalysis[]> {
    this.checkStockId(stockId);

    const netIncomeTrendData = await this.queryEngine
      .executeSql<StocksNetIncomeTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_NET_INCOME_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return netIncomeTrendData.rows;
  }

  async getStocksEpsTrendAnalysis(
    stockId: number
  ): Promise<StocksEpsTrendAnalysis[]> {
    this.checkStockId(stockId);

    const epsTrendData = await this.queryEngine
      .executeSql<StocksEpsTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_EPS_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return epsTrendData.rows;
  }

  async getStocksCashDebtTrendAnalysis(
    stockId: number
  ): Promise<StocksCashDebtTrendAnalysis[]> {
    this.checkStockId(stockId);

    const cashDebtTrendData = await this.queryEngine
      .executeSql<StocksCashDebtTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_CASH_DEBT_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return cashDebtTrendData.rows;
  }

  async getStocksReturnOfCapitalTrendAnalysis(
    stockId: number
  ): Promise<StocksReturnOfCapitalTrendAnalysis[]> {
    this.checkStockId(stockId);

    const returnOfCapitalTrendData = await this.queryEngine
      .executeSql<StocksReturnOfCapitalTrendAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_RETURN_OF_CAPITAL_TREND_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return returnOfCapitalTrendData.rows;
  }

  async getStocksPriceDataLatest(
    stockId: number
  ): Promise<StocksPriceDataLatest | null> {
    this.checkStockId(stockId);

    const priceDataLatest = await this.queryEngine
      .executeSql<StocksPriceDataLatest>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_DATA_LATEST
      )} WHERE stock_id = ${stockId} LIMIT 1`;

    return priceDataLatest.rows[0] || null;
  }

  async getStocksFundingSourcesAnalysis(
    stockId: number
  ): Promise<StocksFundingSourcesAnalysis[]> {
    this.checkStockId(stockId);

    const fundingSourcesData = await this.queryEngine
      .executeSql<StocksFundingSourcesAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FUNDING_SOURCES_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return fundingSourcesData.rows;
  }
}


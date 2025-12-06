import { BadRequestException, Injectable } from '@nestjs/common';
import {
  StocksFundamentalsValuation,
  StocksFundamentalsCashflow,
  StocksFundamentalsMarginGrowth,
  StocksFundamentalsBalance,
  StocksPriceTrendAnalysis,
  StocksValuationTrendAnalysis,
  StocksRevenueTrendAnalysis,
} from '@ef-workspace/shared-utility';
import { SCHEMA_NAMES, VIEW_NAMES } from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';
import { sql } from 'drizzle-orm';

@Injectable()
export class FundamentalsService {
  constructor(private readonly queryEngine: QueryEngine) {}

  async getStocksFundamentalsValuation(
    stockId: number
  ): Promise<StocksFundamentalsValuation[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const valuationData = await this.queryEngine
      .executeSql<StocksFundamentalsValuation>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FUNDAMENTALS_VALUATION
    )} WHERE stock_id = ${stockId} ORDER BY metric_type`;

    return valuationData.rows;
  }

  async getStocksFundamentalsCashflow(
    stockId: number
  ): Promise<StocksFundamentalsCashflow[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const cashflowData = await this.queryEngine
      .executeSql<StocksFundamentalsCashflow>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FUNDAMENTALS_CASHFLOW
    )} WHERE stock_id = ${stockId} ORDER BY metric_type`;

    return cashflowData.rows;
  }

  async getStocksFundamentalsMarginGrowth(
    stockId: number
  ): Promise<StocksFundamentalsMarginGrowth[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const marginGrowthData = await this.queryEngine
      .executeSql<StocksFundamentalsMarginGrowth>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FUNDAMENTALS_MARGIN_GROWTH
    )} WHERE stock_id = ${stockId} ORDER BY metric_type`;

    return marginGrowthData.rows;
  }

  async getStocksFundamentalsBalance(
    stockId: number
  ): Promise<StocksFundamentalsBalance[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const balanceData = await this.queryEngine
      .executeSql<StocksFundamentalsBalance>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FUNDAMENTALS_BALANCE
    )} WHERE stock_id = ${stockId} ORDER BY metric_type`;

    return balanceData.rows;
  }

  async getStocksPriceTrendAnalysis(
    stockId: number
  ): Promise<StocksPriceTrendAnalysis[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const priceTrendData = await this.queryEngine
      .executeSql<StocksPriceTrendAnalysis>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_TREND_ANALYSIS
    )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return priceTrendData.rows;
  }

  async getStocksValuationTrendAnalysis(
    stockId: number
  ): Promise<StocksValuationTrendAnalysis[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const valuationTrendData = await this.queryEngine
      .executeSql<StocksValuationTrendAnalysis>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_VALUATION_TREND_ANALYSIS
    )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return valuationTrendData.rows;
  }

  async getStocksRevenueTrendAnalysis(
    stockId: number
  ): Promise<StocksRevenueTrendAnalysis[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const revenueTrendData = await this.queryEngine
      .executeSql<StocksRevenueTrendAnalysis>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_REVENUE_TREND_ANALYSIS
    )} WHERE stock_id = ${stockId} ORDER BY captured_date DESC, metric_type`;

    return revenueTrendData.rows;
  }
}


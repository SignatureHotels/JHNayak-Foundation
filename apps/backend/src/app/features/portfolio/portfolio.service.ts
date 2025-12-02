import { BadRequestException, Injectable } from '@nestjs/common';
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
} from '@ef-workspace/shared-utility';
import {
  SCHEMA_NAMES,
  VIEW_NAMES,
  TABLE_NAMES,
} from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';
import { sql } from 'drizzle-orm';

@Injectable()
export class PortfolioService {
  constructor(private readonly queryEngine: QueryEngine) {}

  private checkPortfolioId(portfolioId: number) {
    if (!portfolioId) {
      throw new BadRequestException('Portfolio ID is required');
    }
  }

  async getPortfolioNews(
    portfolioId: number
  ): Promise<PortfolioStocksMarketNews[]> {
    this.checkPortfolioId(portfolioId);

    const portfolionews = await this.queryEngine
      .executeSql<PortfolioStocksMarketNews>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_NEWS
    )} WHERE portfolio_id = ${portfolioId}`;

    return portfolionews.rows;
  }

  async getSectorWisePortfolioStocksAllocation(
    portfolioId: number
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    this.checkPortfolioId(portfolioId);

    const sectorWisePortfolioStocksAllocation = await this.queryEngine
      .executeSql<PortfolioSectorWiseStocksAllocation>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
        .VW_SECTORWISE_PORTFOLIO_STOCKS_ALLOCATION
    )} WHERE portfolio_id = ${portfolioId}`;

    return sectorWisePortfolioStocksAllocation.rows;
  }

  async getPortfolioAlerts(
    portfolioId: number
  ): Promise<PortfolioStocksMarketAlerts[]> {
    this.checkPortfolioId(portfolioId);

    const portfolioAlerts = await this.queryEngine
      .executeSql<PortfolioStocksMarketAlerts>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_ALERTS
    )} WHERE portfolio_id = ${portfolioId}`;

    return portfolioAlerts.rows;
  }

  async getPortfolioUpcomingEarnings(
    portfolioId: number
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    this.checkPortfolioId(portfolioId);

    const portfolioUpcomingEarnings = await this.queryEngine
      .executeSql<PortfolioStocksUpcomingEarnings>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
        .VW_PORTFOLIO_STOCKS_UPCOMING_EARNINGS
    )} WHERE portfolio_id = ${portfolioId}`;

    return portfolioUpcomingEarnings.rows;
  }

  async getPortfolioBenchmarkDrawdownValueTrend(
    portfolioId: number
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    this.checkPortfolioId(portfolioId);

    const portfolioBenchmarkDrawdown = await this.queryEngine
      .executeSql<PortfolioBenchmarkDrawdownValueTrend>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
        .VW_PORTFOLIO_BENCHMARK_DRAWDOWN_VALUE_TREND
    )} WHERE portfolio_id = ${portfolioId}`;

    return portfolioBenchmarkDrawdown.rows;
  }

  async getPortfolioStocksDetails(
    portfolioId: number
  ): Promise<PortfolioStocksDetails[]> {
    this.checkPortfolioId(portfolioId);

    const portfolioStocksDetails = await this.queryEngine
      .executeSql<PortfolioStocksDetails>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS
    )} WHERE portfolio_id = ${portfolioId}`;

    return portfolioStocksDetails.rows;
  }

  async getPortfolioSummary(
    portfolioId: number
  ): Promise<PortfolioSummary[]> {
    this.checkPortfolioId(portfolioId);

    const portfolioSummary = await this.queryEngine
      .executeSql<PortfolioSummary>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_SUMMARY
    )} WHERE portfolio_id = ${portfolioId}`;

    return portfolioSummary.rows;
  }

  async getPortfolioStocksEvents(
    portfolioId: number
  ): Promise<PortfolioStocksEvents[]> {
    this.checkPortfolioId(portfolioId);

    const portfolioStocksEvents = await this.queryEngine
      .executeSql<PortfolioStocksEvents>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_EVENTS
    )} WHERE portfolio_id = ${portfolioId}`;

    return portfolioStocksEvents.rows;
  }

  async getPortfolioAiAnalysis(
    portfolioId: number
  ): Promise<PortfolioAiAnalysis[]> {
    this.checkPortfolioId(portfolioId);

    const portfolioAiAnalysis = await this.queryEngine
      .executeSql<PortfolioAiAnalysis>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_AI_ANALYSIS
    )} WHERE portfolio_id = ${portfolioId}`;

    return portfolioAiAnalysis.rows;
  }

  async getPortfolioStocksMetricsDetails(
    portfolioId: number
  ): Promise<StockMetricsDetails[]> {
    this.checkPortfolioId(portfolioId);

    // Join vw_stocks_metrics_details with portfolio_stocks to filter by portfolio_id
    const stocksMetricsDetails = await this.queryEngine
      .executeSql<StockMetricsDetails>`
      SELECT 
        smd.stock_id,
        smd.metric_id,
        smd.metric_value,
        smd.snapshot_timestamp,
        smd.metric_name,
        smd.metric_category,
        smd.metric_unit
      FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_METRICS_DETAILS
      )} smd
      INNER JOIN ${sql.raw(
        TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
      )} ps
      ON smd.stock_id = ps.stock_id
      WHERE ps.portfolio_id = ${portfolioId}
    `;

    return stocksMetricsDetails.rows;
  }

  async getIndustryAverageMetricValues(
    sector: string
  ): Promise<IndustryAverageMetricValues[]> {
    if (!sector) {
      throw new BadRequestException('Sector is required');
    }

    const industryAverageMetrics = await this.queryEngine
      .executeSql<IndustryAverageMetricValues>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_INDUSTRY_AVERAGE_METRIC_VALUES
    )} WHERE sector = ${sector}`;

    return industryAverageMetrics.rows;
  }
}

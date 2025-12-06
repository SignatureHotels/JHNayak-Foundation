import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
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
  UpdatePortfolioStockQuantityRequest,
  UpdatePortfolioStockQuantityResponse,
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
  private readonly logger = new Logger(PortfolioService.name);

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

  async getStocksMetricsDetails(
    stockId: number
  ): Promise<StockMetricsDetails[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const stocksMetricsDetails = await this.queryEngine
      .executeSql<StockMetricsDetails>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_METRICS_DETAILS
    )} WHERE stock_id = ${stockId}`;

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

  async updatePortfolioStockQuantity(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockQuantityRequest
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    // Validate portfolio_id
    if (!portfolioId) {
      throw new BadRequestException('Portfolio ID is required');
    }

    // Validate stock_id
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    // Validate quantity
    if (updateRequest.quantity === null || updateRequest.quantity === undefined) {
      throw new BadRequestException('Quantity is required');
    }

    if (updateRequest.quantity < 0) {
      throw new BadRequestException('Quantity cannot be negative');
    }

    // First, get the existing row to copy avg_buy_price and currency_code
    // We'll get the most recent row for this portfolio_id + stock_id combination
    const existingRow = await this.queryEngine
      .executeSql<{
        portfolio_stock_id: number;
        portfolio_id: number;
        stock_id: number;
        quantity: number;
        avg_buy_price: number;
        currency_code: string;
        last_updated: string;
      }>`
      SELECT 
        portfolio_stock_id,
        portfolio_id,
        stock_id,
        quantity,
        avg_buy_price,
        currency_code,
        last_updated
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
      WHERE portfolio_id = ${portfolioId}
        AND stock_id = ${stockId}
      ORDER BY last_updated DESC
      LIMIT 1
    `;

    if (existingRow.rows.length === 0) {
      throw new BadRequestException(
        `Portfolio stock with portfolio_id ${portfolioId} and stock_id ${stockId} not found`
      );
    }

    const existing = existingRow.rows[0];

    // INSERT a new row with:
    // - Same portfolio_id, stock_id, avg_buy_price, currency_code
    // - NEW quantity and NEW last_updated timestamp
    // The old row remains in the table (history/audit trail)
    try {
      const insertResult = await this.queryEngine
        .executeSql<UpdatePortfolioStockQuantityResponse>`
        INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
          (portfolio_id, stock_id, quantity, avg_buy_price, currency_code, last_updated)
        VALUES
          (${existing.portfolio_id}, ${existing.stock_id}, ${updateRequest.quantity}, ${existing.avg_buy_price}, ${existing.currency_code}, CURRENT_TIMESTAMP)
        RETURNING 
          portfolio_stock_id,
          portfolio_id,
          stock_id,
          quantity,
          last_updated
      `;

      return insertResult.rows[0];
    } catch (error: unknown) {
      // Log the full error for debugging
      this.logger.error('Error updating portfolio stock quantity:', error);

      // Handle database permission errors
      if (
        error &&
        typeof error === 'object' &&
        'cause' in error &&
        error.cause &&
        typeof error.cause === 'object' &&
        'code' in error.cause
      ) {
        const dbError = error.cause as { code?: string; message?: string; detail?: string };
        
        if (dbError.code === '42501') {
          throw new InternalServerErrorException(
            'Database permission denied. Please grant INSERT permission on ingest_db.portfolio_stocks table to the database user.'
          );
        }
        
        // Handle primary key constraint violation (sequence out of sync)
        if (dbError.code === '23505') {
          throw new InternalServerErrorException(
            `Duplicate key error: ${dbError.detail || dbError.message || 'The portfolio_stock_id sequence may be out of sync. Please sync the sequence with: SELECT setval(\'ingest_db.portfolio_stocks_portfolio_stock_id_seq\', (SELECT MAX(portfolio_stock_id) FROM ingest_db.portfolio_stocks));'}`
          );
        }
        
        // Handle other database errors
        throw new InternalServerErrorException(
          `Database error: ${dbError.message || 'Unknown database error'} (Code: ${dbError.code})`
        );
      }

      // Handle Drizzle query errors
      if (
        error &&
        typeof error === 'object' &&
        'message' in error &&
        typeof error.message === 'string'
      ) {
        throw new InternalServerErrorException(
          `Failed to update portfolio stock quantity: ${error.message}`
        );
      }

      // Re-throw other errors as-is
      throw new InternalServerErrorException(
        'An unexpected error occurred while updating portfolio stock quantity'
      );
    }
  }
}

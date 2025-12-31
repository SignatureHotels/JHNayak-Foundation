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
  PortfolioStockFlag,
  PaginatedResponse,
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
  private readonly cache = new Map<string, { data: any; expiry: number }>();
  private readonly CACHE_TTL = 300000; // 5 minutes in milliseconds

  constructor(private readonly queryEngine: QueryEngine) { }

  private checkPortfolioId(portfolioId: number) {
    if (!portfolioId) {
      throw new BadRequestException('Portfolio ID is required');
    }
  }

  async getUserPortfolios(userId: number): Promise<any[]> {
    // Per requirements: All users should see the default "EF Core Portfolio" (ID 1)
    // We ignore the userId and always fetch portfolio_id = 1
    const portfolios = await this.queryEngine.executeSql<any>`
      SELECT * FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
      WHERE portfolio_id = 1
    `;

    return portfolios.rows;
  }

  async getPortfolioNews(
    portfolioId: number,
    limit = 250,
    offset = 0
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    this.checkPortfolioId(portfolioId);

    const [rows, countResult] = await Promise.all([
      this.queryEngine.executeSql<PortfolioStocksMarketNews>`
        WITH RankedNews AS (
          SELECT *,
                 ROW_NUMBER() OVER (PARTITION BY stock_id ORDER BY published_date DESC) as news_rank
          FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_NEWS
      )}
          WHERE portfolio_id = ${portfolioId}
        )
        SELECT * FROM RankedNews
        ORDER BY news_rank ASC, published_date DESC
        LIMIT ${limit} OFFSET ${offset}
      `,
      this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(*) as count FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_NEWS
      )} 
        WHERE portfolio_id = ${portfolioId}
      `,
    ]);

    const total = parseInt(countResult.rows[0]?.count || '0', 10);
    const numLimit = Number(limit);
    const numOffset = Number(offset);
    const page = Math.floor(numOffset / numLimit) + 1;
    const hasNextPage = numOffset + numLimit < total;

    return {
      data: rows.rows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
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
    portfolioId: number,
    limit = 250,
    offset = 0
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    this.checkPortfolioId(portfolioId);

    const [rows, countResult] = await Promise.all([
      this.queryEngine.executeSql<PortfolioStocksMarketAlerts>`
        WITH RankedAlerts AS (
          SELECT *,
                 ROW_NUMBER() OVER (PARTITION BY stock_id ORDER BY alert_date DESC, created_at DESC) as alert_rank
          FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_ALERTS
      )}
          WHERE portfolio_id = ${portfolioId}
        )
        SELECT * FROM RankedAlerts
        ORDER BY alert_rank ASC, alert_date DESC, created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `,
      this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(*) as count FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_ALERTS
      )} 
        WHERE portfolio_id = ${portfolioId}
      `,
    ]);

    const total = parseInt(countResult.rows[0]?.count || '0', 10);
    const numLimit = Number(limit);
    const numOffset = Number(offset);
    const page = Math.floor(numOffset / numLimit) + 1;
    const hasNextPage = numOffset + numLimit < total;

    return {
      data: rows.rows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
  }

  async getPortfolioUpcomingEarnings(
    portfolioId: number
  ): Promise<PortfolioStocksUpcomingEarnings[]> {
    this.checkPortfolioId(portfolioId);

    const portfolioUpcomingEarnings = await this.queryEngine
      .executeSql<PortfolioStocksUpcomingEarnings>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_UPCOMING_EARNINGS
      )} WHERE portfolio_id = ${portfolioId}`;

    return portfolioUpcomingEarnings.rows;
  }

  async getPortfolioBenchmarkDrawdownValueTrend(
    portfolioId: number,
    days = 90
  ): Promise<PortfolioBenchmarkDrawdownValueTrend[]> {
    this.checkPortfolioId(portfolioId);

    const cacheKey = `drawdown_trend_${portfolioId}_${days}`;
    const cached = this.cache.get(cacheKey);

    if (cached && cached.expiry > Date.now()) {
      return cached.data;
    }

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffDateStr = cutoffDate.toISOString().split('T')[0];

    const portfolioBenchmarkDrawdown = await this.queryEngine
      .executeSql<PortfolioBenchmarkDrawdownValueTrend>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
          .VW_PORTFOLIO_BENCHMARK_DRAWDOWN_VALUE_TREND
      )} WHERE portfolio_id = ${portfolioId} AND valuation_date >= ${cutoffDateStr}`;

    this.cache.set(cacheKey, {
      data: portfolioBenchmarkDrawdown.rows,
      expiry: Date.now() + this.CACHE_TTL,
    });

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

  async getPortfolioSummary(portfolioId: number): Promise<PortfolioSummary[]> {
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

  async getStockFlags(stockId: number): Promise<PortfolioStockFlag[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const stockFlags = await this.queryEngine.executeSql<PortfolioStockFlag>`
      SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FLAGS
    )}
      WHERE stock_id = ${stockId}
    `;

    return stockFlags.rows;
  }

  async updatePortfolioStockQuantity(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockQuantityRequest
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    this.validateUpdateRequest(portfolioId, stockId, updateRequest);

    const existing = await this.getExistingPortfolioStock(portfolioId, stockId);

    try {
      return await this.insertPortfolioStock(existing, updateRequest.quantity);
    } catch (error: unknown) {
      return this.handleInsertError(error, existing, updateRequest.quantity);
    }
  }

  private validateUpdateRequest(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockQuantityRequest
  ): void {
    this.checkPortfolioId(portfolioId);

    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    if (
      updateRequest.quantity === null ||
      updateRequest.quantity === undefined
    ) {
      throw new BadRequestException('Quantity is required');
    }

    if (updateRequest.quantity < 0) {
      throw new BadRequestException('Quantity cannot be negative');
    }
  }

  private async getExistingPortfolioStock(
    portfolioId: number,
    stockId: number
  ): Promise<{
    portfolio_id: number;
    stock_id: number;
    avg_buy_price: number;
    currency_code: string;
  }> {
    const existingRow = await this.queryEngine.executeSql<{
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
    return {
      portfolio_id: existing.portfolio_id,
      stock_id: existing.stock_id,
      avg_buy_price: existing.avg_buy_price,
      currency_code: existing.currency_code,
    };
  }

  private async insertPortfolioStock(
    existing: {
      portfolio_id: number;
      stock_id: number;
      avg_buy_price: number;
      currency_code: string;
    },
    quantity: number
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    const insertResult = await this.queryEngine
      .executeSql<UpdatePortfolioStockQuantityResponse>`
      INSERT INTO ${sql.raw(
        TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
      )}
        (portfolio_id, stock_id, quantity, avg_buy_price, currency_code, last_updated)
      VALUES
        (${existing.portfolio_id}, ${existing.stock_id}, ${quantity}, ${existing.avg_buy_price
      }, ${existing.currency_code}, CURRENT_TIMESTAMP)
      RETURNING 
        portfolio_stock_id,
        portfolio_id,
        stock_id,
        quantity,
        last_updated
    `;

    return insertResult.rows[0];
  }

  private async handleInsertError(
    error: unknown,
    existing: {
      portfolio_id: number;
      stock_id: number;
      avg_buy_price: number;
      currency_code: string;
    },
    quantity: number
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    this.logger.error('Error updating portfolio stock quantity:', error);

    const dbError = this.extractDatabaseError(error);

    if (dbError) {
      if (dbError.code === '42501') {
        throw new InternalServerErrorException(
          'Database permission denied. Please grant INSERT permission on ingest_db.portfolio_stocks table to the database user.'
        );
      }

      if (dbError.code === '23505') {
        return this.handleSequenceSyncError(existing, quantity, dbError);
      }

      throw new InternalServerErrorException(
        `Database error: ${dbError.message || 'Unknown database error'
        } (Code: ${dbError.code})`
      );
    }

    // Handle Drizzle query errors
    if (this.isDrizzleError(error)) {
      throw new InternalServerErrorException(
        `Failed to update portfolio stock quantity: ${error.message}`
      );
    }

    throw new InternalServerErrorException(
      'An unexpected error occurred while updating portfolio stock quantity'
    );
  }

  private extractDatabaseError(
    error: unknown
  ): { code?: string; message?: string; detail?: string } | null {
    if (
      error &&
      typeof error === 'object' &&
      'cause' in error &&
      error.cause &&
      typeof error.cause === 'object' &&
      'code' in error.cause
    ) {
      return error.cause as {
        code?: string;
        message?: string;
        detail?: string;
      };
    }
    return null;
  }

  private isDrizzleError(error: unknown): error is { message: string } {
    return (
      error !== null &&
      typeof error === 'object' &&
      'message' in error &&
      typeof error.message === 'string'
    );
  }

  private async handleSequenceSyncError(
    existing: {
      portfolio_id: number;
      stock_id: number;
      avg_buy_price: number;
      currency_code: string;
    },
    quantity: number,
    dbError: { code?: string; message?: string; detail?: string }
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    this.logger.warn(
      'Portfolio stock ID sequence is out of sync. Attempting to fix automatically...'
    );

    try {
      await this.syncPortfolioStockSequence();
      this.logger.log('Sequence fixed successfully. Retrying insert...');

      return await this.insertPortfolioStock(existing, quantity);
    } catch (retryError: unknown) {
      this.logger.error('Failed to fix sequence and retry:', retryError);
      throw new InternalServerErrorException(
        `Duplicate key error: ${dbError.detail ||
        dbError.message ||
        "The portfolio_stock_id sequence may be out of sync. Please sync the sequence with: SELECT setval('ingest_db.portfolio_stocks_portfolio_stock_id_seq', (SELECT MAX(portfolio_stock_id) FROM ingest_db.portfolio_stocks));"
        }`
      );
    }
  }

  private async syncPortfolioStockSequence(): Promise<void> {
    await this.queryEngine.executeSql`
      SELECT setval(
        '${sql.raw(
      `${SCHEMA_NAMES.INGEST_DB}.portfolio_stocks_portfolio_stock_id_seq`
    )}',
        COALESCE((SELECT MAX(portfolio_stock_id) FROM ${sql.raw(
      TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS
    )}), 0) + 1,
        false
      )
    `;
  }
}

import { BadRequestException, Injectable } from '@nestjs/common';
import { StocksIndicators, InstrumentPrices, ForexRates, BenchmarkHistory, InstrumentCorrelationMatrixLatest, StockVsBenchmarkVolatility, StocksUpcomingEvents, StocksDriverAnalysis, StocksInsightsAiSummary } from '@ef-workspace/shared-utility';
import { SCHEMA_NAMES, VIEW_NAMES } from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';
import { sql } from 'drizzle-orm';

@Injectable()
export class InsightsService {
  constructor(private readonly queryEngine: QueryEngine) {}

  private checkStockId(stockId: number) {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }
  }

  private checkInstrumentId(instrumentId: number) {
    if (!instrumentId) {
      throw new BadRequestException('Instrument ID is required');
    }
  }

  private checkBenchmarkId(benchmarkId: number) {
    if (!benchmarkId) {
      throw new BadRequestException('Benchmark ID is required');
    }
  }

  async getStocksIndicators(
    stockId: number
  ): Promise<StocksIndicators[]> {
    this.checkStockId(stockId);

    const indicatorsData = await this.queryEngine
      .executeSql<StocksIndicators>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_INDICATORS
    )} WHERE stock_id = ${stockId} ORDER BY indicator_name, recorded_at DESC`;

    return indicatorsData.rows;
  }

  async getInstrumentPrices(
    instrumentId: number
  ): Promise<InstrumentPrices[]> {
    this.checkInstrumentId(instrumentId);

    const instrumentPricesData = await this.queryEngine
      .executeSql<InstrumentPrices>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_INSTRUMENT_PRICES
    )} WHERE instrument_id = ${instrumentId} ORDER BY price_date DESC`;

    return instrumentPricesData.rows;
  }

  async getForexRates(): Promise<ForexRates[]> {
    const forexRatesData = await this.queryEngine
      .executeSql<ForexRates>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_FOREX_RATES
    )} ORDER BY rate_date DESC, source_currency, target_currency`;

    return forexRatesData.rows;
  }

  async getBenchmarkHistory(
    benchmarkId: number
  ): Promise<BenchmarkHistory[]> {
    this.checkBenchmarkId(benchmarkId);

    const benchmarkHistoryData = await this.queryEngine
      .executeSql<BenchmarkHistory>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_BENCHMARK_HISTORY
    )} WHERE benchmark_id = ${benchmarkId} ORDER BY valuation_date DESC`;

    return benchmarkHistoryData.rows;
  }

  async getInstrumentCorrelationMatrixLatest(): Promise<InstrumentCorrelationMatrixLatest[]> {
    const correlationMatrixData = await this.queryEngine
      .executeSql<InstrumentCorrelationMatrixLatest>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_INSTRUMENT_CORRELATION_MATRIX_LATEST
    )} ORDER BY entity_a, entity_b, calculated_at DESC`;

    return correlationMatrixData.rows;
  }

  async getStockVsBenchmarkVolatility(
    stockId: number
  ): Promise<StockVsBenchmarkVolatility[]> {
    this.checkStockId(stockId);

    const stockVsBenchmarkVolatilityData = await this.queryEngine
      .executeSql<StockVsBenchmarkVolatility>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_VS_BENCHMARK_VOLATILITY
    )} WHERE stock_id = ${stockId} ORDER BY period, benchmark_symbol`;

    return stockVsBenchmarkVolatilityData.rows;
  }

  async getStocksUpcomingEvents(
    stockId: number
  ): Promise<StocksUpcomingEvents[]> {
    this.checkStockId(stockId);

    const stocksUpcomingEventsData = await this.queryEngine
      .executeSql<StocksUpcomingEvents>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_UPCOMING_EVENTS
    )} WHERE stock_id = ${stockId} ORDER BY expected_event_time ASC, event_type`;

    return stocksUpcomingEventsData.rows;
  }

  async getStocksDriverAnalysis(
    stockId: number
  ): Promise<StocksDriverAnalysis[]> {
    this.checkStockId(stockId);

    const stocksDriverAnalysisData = await this.queryEngine
      .executeSql<StocksDriverAnalysis>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DRIVER_ANALYSIS
    )} WHERE stock_id = ${stockId} ORDER BY impact_score DESC, analyzed_date DESC, driver_name`;

    return stocksDriverAnalysisData.rows;
  }

  async getStocksInsightsAiSummary(
    stockId: number
  ): Promise<StocksInsightsAiSummary | null> {
    this.checkStockId(stockId);

    const stocksInsightsAiSummaryData = await this.queryEngine
      .executeSql<StocksInsightsAiSummary>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_INSIGHTS_AI_SUMMARY
    )} WHERE stock_id = ${stockId} ORDER BY generated_at DESC LIMIT 1`;

    return stocksInsightsAiSummaryData.rows[0] || null;
  }
}


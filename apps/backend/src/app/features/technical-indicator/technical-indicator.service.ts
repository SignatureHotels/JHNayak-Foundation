import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { sql } from 'drizzle-orm';
import { firstValueFrom } from 'rxjs';
import {
  TechnicalIndicatorAnalysis,
  TechnicalIndicatorV2,
  EnhancedCompositeSignal,
  TechnicalAiOutlook,
  TechnicalAiNewsSummary,
  TechnicalAiEvent,
  TechnicalAlphaScore,
  TechnicalSentimentScore,
  TechnicalNewsScore,
  TechnicalEventsScore,
  TechnicalFundamentalGrade,
} from '@ef-workspace/shared-utility';
import { SCHEMA_NAMES, VIEW_NAMES } from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';

type FmpCompanyProfileItem = {
  symbol?: string;
  volume?: unknown;
  averageVolume?: unknown;
  marketCap?: unknown;
  currency?: string | null;
};

export type TechnicalIndicatorProfile = {
  symbol: string;
  volume: number | null;
  averageVolume: number | null;
  marketCap: number | null;
  currency: string | null;
};

export type TechnicalIndicatorPriceHigh = {
  stockId: number;
  highPrice: number | null;
};

@Injectable()
export class TechnicalIndicatorService {
  private readonly profileUrl: string;
  private readonly apiKey: string;
  private readonly profileRequestTimeoutMs = 3000;

  constructor(
    private readonly httpService: HttpService,
    private readonly queryEngine: QueryEngine,
    private readonly configService: ConfigService
  ) {
    this.profileUrl =
      this.configService.get<string>('EARNINGS_PROFILE_URL')?.trim() ||
      this.configService.get<string>('FMP_PROFILE_URL')?.trim() ||
      '';
    this.apiKey =
      this.configService.get<string>('EARNINGS_CALENDAR_API_KEY')?.trim() ||
      this.configService.get<string>('FMP_API_KEY')?.trim() ||
      this.configService.get<string>('INTRADAY_1MIN_API')?.trim() ||
      '';
  }

  async getProfile(symbol: string): Promise<TechnicalIndicatorProfile | null> {
    const normalizedSymbol = symbol.trim().toUpperCase();

    if (!normalizedSymbol) {
      throw new BadRequestException('symbol is required');
    }

    if (!this.profileUrl) {
      throw new InternalServerErrorException(
        'Technical indicator profile URL is not configured'
      );
    }

    const url = this.buildCompanyProfileUrl(normalizedSymbol);
    let data: FmpCompanyProfileItem[];

    try {
      const response = await firstValueFrom(
        this.httpService.get<FmpCompanyProfileItem[]>(url, {
          timeout: this.profileRequestTimeoutMs,
        })
      );

      data = Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      if (error instanceof InternalServerErrorException) {
        throw error;
      }

      return null;
    }

    const profile =
      data.find(
        (item) => item.symbol?.trim().toUpperCase() === normalizedSymbol
      ) ||
      data[0] ||
      null;

    if (!profile) {
      return null;
    }

    return {
      symbol: profile.symbol?.trim() || normalizedSymbol,
      volume: this.toNullableNumber(profile.volume),
      averageVolume: this.toNullableNumber(profile.averageVolume),
      marketCap: this.toNullableNumber(profile.marketCap),
      currency: profile.currency?.trim() || null,
    };
  }

  async getPriceHigh24h(stockId: number): Promise<TechnicalIndicatorPriceHigh> {
    const normalizedStockId = Number(stockId);

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const result = await this.queryEngine.executeSql<{
      high_price: number | string | null;
    }>`
      SELECT MAX(price_local_curr) AS high_price
      FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_DATA_HISTORY
    )}
      WHERE stock_id = ${normalizedStockId}
        AND captured_at >= NOW() - INTERVAL '24 hours'
        AND price_local_curr IS NOT NULL
    `;

    return {
      stockId: normalizedStockId,
      highPrice: this.toNullableNumber(result.rows[0]?.high_price),
    };
  }

  private buildCompanyProfileUrl(symbol: string): string {
    const url = new URL(this.profileUrl);

    url.searchParams.set('symbol', symbol);

    if (!url.searchParams.has('apikey')) {
      if (!this.apiKey) {
        throw new InternalServerErrorException(
          'Technical indicator profile API key is not configured'
        );
      }

      url.searchParams.set('apikey', this.apiKey);
    }

    return url.toString();
  }

  async getTechnicalIndicatorV2(
    stockId: number,
    days = 30
  ): Promise<TechnicalIndicatorV2[]> {
    const normalizedStockId = Number(stockId);
    const normalizedDays = Math.min(Math.max(Number(days) || 30, 1), 365);

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const viewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_TECHNICAL_INDICATOR_V2;

    if (normalizedDays === 1) {
      const result = await this.queryEngine.executeSql<TechnicalIndicatorV2>`
        SELECT *
        FROM ${sql.raw(viewName)}
        WHERE stock_id = ${normalizedStockId}
          AND evidence_date = (
            SELECT MAX(evidence_date)
            FROM ${sql.raw(viewName)}
            WHERE stock_id = ${normalizedStockId}
          )
        LIMIT 1
      `;

      return result.rows;
    }

    const result = await this.queryEngine.executeSql<TechnicalIndicatorV2>`
      SELECT *
      FROM ${sql.raw(viewName)}
      WHERE stock_id = ${normalizedStockId}
      ORDER BY evidence_date DESC
      LIMIT ${normalizedDays}
    `;

    return result.rows;
  }

  async getIndicatorAnalysis(
    stockId: number,
    days?: number,
    metric?: string
  ): Promise<TechnicalIndicatorAnalysis[]> {
    const normalizedStockId = Number(stockId);

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const viewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_TECHNICAL_INDICATOR_ANALYSIS;
    const normalizedMetric = metric?.trim() || '';
    const hasDays =
      days !== undefined && days !== null && !Number.isNaN(Number(days));
    const normalizedDays = hasDays
      ? Math.min(Math.max(Number(days) || 1, 1), 400)
      : undefined;

    if (normalizedDays !== undefined) {
      const conditions = [
        sql`stock_id = ${normalizedStockId}`,
        sql`analysis_date >= (CURRENT_DATE - ${normalizedDays} * INTERVAL '1 day')`,
      ];

      if (normalizedMetric) {
        conditions.push(sql`metric = ${normalizedMetric}`);
      }

      const whereClause = sql.join(conditions, sql` AND `);

      const result = await this.queryEngine.executeSql<TechnicalIndicatorAnalysis>`
        SELECT
          stock_id,
          ticker,
          to_char(analysis_date::date, 'YYYY-MM-DD') AS analysis_date,
          sort_order,
          metric,
          value,
          status,
          interpretation
        FROM ${sql.raw(viewName)}
        WHERE ${whereClause}
        ORDER BY analysis_date ASC, sort_order ASC
      `;

      return result.rows;
    }

    const latestConditions = [sql`stock_id = ${normalizedStockId}`];
    if (normalizedMetric) {
      latestConditions.push(sql`metric = ${normalizedMetric}`);
    }
    const latestWhere = sql.join(latestConditions, sql` AND `);

    const result = await this.queryEngine.executeSql<TechnicalIndicatorAnalysis>`
      SELECT
        stock_id,
        ticker,
        to_char(analysis_date::date, 'YYYY-MM-DD') AS analysis_date,
        sort_order,
        metric,
        value,
        status,
        interpretation
      FROM ${sql.raw(viewName)}
      WHERE ${latestWhere}
        AND analysis_date = (
          SELECT MAX(analysis_date)
          FROM ${sql.raw(viewName)}
          WHERE stock_id = ${normalizedStockId}
        )
      ORDER BY sort_order ASC
    `;

    return result.rows;
  }

  async getEnhancedCompositeSignals(
    stockId: number,
    timeframe = '1D',
    limit = 10
  ): Promise<EnhancedCompositeSignal[]> {
    const normalizedStockId = Number(stockId);
    const normalizedLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
    const normalizedTimeframe = timeframe.trim().toUpperCase() || '1D';

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const viewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_ENHANCED_COMPOSITE_SIGNALS;

    const result = await this.queryEngine.executeSql<EnhancedCompositeSignal>`
      SELECT *
      FROM ${sql.raw(viewName)}
      WHERE stock_id = ${normalizedStockId}
        AND UPPER(timeframe) = ${normalizedTimeframe}
        AND signal_time = (
          SELECT MAX(signal_time)
          FROM ${sql.raw(viewName)}
          WHERE stock_id = ${normalizedStockId}
            AND UPPER(timeframe) = ${normalizedTimeframe}
        )
      ORDER BY confidence_score DESC NULLS LAST
      LIMIT ${normalizedLimit}
    `;

    return result.rows;
  }

  async getAiTechnicalOutlook(
    stockId: number,
    timeframe = '1D'
  ): Promise<TechnicalAiOutlook | null> {
    const normalizedStockId = Number(stockId);
    const normalizedTimeframe = timeframe.trim().toUpperCase() || '1D';

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const viewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_TECHNICAL_AI_OUTLOOK;

    const result = await this.queryEngine.executeSql<TechnicalAiOutlook>`
      SELECT *
      FROM ${sql.raw(viewName)}
      WHERE stock_id = ${normalizedStockId}
        AND UPPER(timeframe) = ${normalizedTimeframe}
        AND outlook_date = (
          SELECT MAX(outlook_date)
          FROM ${sql.raw(viewName)}
          WHERE stock_id = ${normalizedStockId}
            AND UPPER(timeframe) = ${normalizedTimeframe}
        )
      LIMIT 1
    `;

    return result.rows[0] ?? null;
  }

  async getAiNewsSummary(stockId: number): Promise<TechnicalAiNewsSummary | null> {
    const normalizedStockId = Number(stockId);

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const viewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_TECHNICAL_AI_NEWS_SUMMARY;

    const result = await this.queryEngine.executeSql<TechnicalAiNewsSummary>`
      SELECT *
      FROM ${sql.raw(viewName)}
      WHERE stock_id = ${normalizedStockId}
        AND news_date = (
          SELECT MAX(news_date)
          FROM ${sql.raw(viewName)}
          WHERE stock_id = ${normalizedStockId}
        )
      LIMIT 1
    `;

    return result.rows[0] ?? null;
  }

  async getAlphaScore(stockId: number): Promise<TechnicalAlphaScore | null> {
    const normalizedStockId = Number(stockId);

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const viewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_TECHNICAL_ALPHA_SCORE;

    const result = await this.queryEngine.executeSql<TechnicalAlphaScore>`
      SELECT *
      FROM ${sql.raw(viewName)}
      WHERE stock_id = ${normalizedStockId}
        AND score_date = (
          SELECT MAX(score_date)
          FROM ${sql.raw(viewName)}
          WHERE stock_id = ${normalizedStockId}
        )
      LIMIT 1
    `;

    return result.rows[0] ?? null;
  }

  async getSentimentScore(
    stockId: number,
    days = 30
  ): Promise<TechnicalSentimentScore[]> {
    const normalizedStockId = Number(stockId);
    const normalizedDays = Math.min(Math.max(Number(days) || 30, 1), 365);

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const viewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_TECHNICAL_SENTIMENT_SCORE;

    if (normalizedDays === 1) {
      const result = await this.queryEngine.executeSql<TechnicalSentimentScore>`
        SELECT *
        FROM ${sql.raw(viewName)}
        WHERE stock_id = ${normalizedStockId}
          AND score_date = (
            SELECT MAX(score_date)
            FROM ${sql.raw(viewName)}
            WHERE stock_id = ${normalizedStockId}
          )
        LIMIT 1
      `;

      return result.rows;
    }

    const result = await this.queryEngine.executeSql<TechnicalSentimentScore>`
      SELECT *
      FROM ${sql.raw(viewName)}
      WHERE stock_id = ${normalizedStockId}
      ORDER BY score_date DESC
      LIMIT ${normalizedDays}
    `;

    return result.rows;
  }

  async getNewsScore(
    stockId: number,
    days = 30
  ): Promise<TechnicalNewsScore[]> {
    const normalizedStockId = Number(stockId);
    const normalizedDays = Math.min(Math.max(Number(days) || 30, 1), 365);

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const viewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_TECHNICAL_NEWS_SCORE;

    if (normalizedDays === 1) {
      const result = await this.queryEngine.executeSql<TechnicalNewsScore>`
        SELECT *
        FROM ${sql.raw(viewName)}
        WHERE stock_id = ${normalizedStockId}
          AND score_date = (
            SELECT MAX(score_date)
            FROM ${sql.raw(viewName)}
            WHERE stock_id = ${normalizedStockId}
          )
        LIMIT 1
      `;

      return result.rows;
    }

    const result = await this.queryEngine.executeSql<TechnicalNewsScore>`
      SELECT *
      FROM ${sql.raw(viewName)}
      WHERE stock_id = ${normalizedStockId}
      ORDER BY score_date DESC
      LIMIT ${normalizedDays}
    `;

    return result.rows;
  }

  async getEventsScore(
    stockId: number,
    days = 30
  ): Promise<TechnicalEventsScore[]> {
    const normalizedStockId = Number(stockId);
    const normalizedDays = Math.min(Math.max(Number(days) || 30, 1), 365);

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const viewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_TECHNICAL_EVENTS_SCORE;

    if (normalizedDays === 1) {
      const result = await this.queryEngine.executeSql<TechnicalEventsScore>`
        SELECT *
        FROM ${sql.raw(viewName)}
        WHERE stock_id = ${normalizedStockId}
          AND score_date = (
            SELECT MAX(score_date)
            FROM ${sql.raw(viewName)}
            WHERE stock_id = ${normalizedStockId}
          )
        ORDER BY event_date DESC NULLS LAST
        LIMIT 1
      `;

      return result.rows;
    }

    const result = await this.queryEngine.executeSql<TechnicalEventsScore>`
      SELECT *
      FROM ${sql.raw(viewName)}
      WHERE stock_id = ${normalizedStockId}
      ORDER BY score_date DESC, event_date DESC NULLS LAST
      LIMIT ${normalizedDays}
    `;

    return result.rows;
  }

  async getFundamentalGrades(
    stockId: number,
    days = 30
  ): Promise<TechnicalFundamentalGrade[]> {
    const normalizedStockId = Number(stockId);
    const normalizedDays = Math.min(Math.max(Number(days) || 30, 1), 365);

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const viewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_FUNDAMENTAL_GRADES;

    if (normalizedDays === 1) {
      const result = await this.queryEngine.executeSql<TechnicalFundamentalGrade>`
        SELECT *
        FROM ${sql.raw(viewName)}
        WHERE stock_id = ${normalizedStockId}
          AND grading_date = (
            SELECT MAX(grading_date)
            FROM ${sql.raw(viewName)}
            WHERE stock_id = ${normalizedStockId}
          )
        LIMIT 1
      `;

      return result.rows;
    }

    const result = await this.queryEngine.executeSql<TechnicalFundamentalGrade>`
      SELECT *
      FROM ${sql.raw(viewName)}
      WHERE stock_id = ${normalizedStockId}
      ORDER BY grading_date DESC
      LIMIT ${normalizedDays}
    `;

    return result.rows;
  }

  async getTechnicalEvents(
    stockId: number,
    limit = 1
  ): Promise<TechnicalAiEvent[]> {
    const normalizedStockId = Number(stockId);
    const normalizedLimit = Math.min(Math.max(Number(limit) || 1, 1), 50);

    if (!Number.isFinite(normalizedStockId) || normalizedStockId <= 0) {
      throw new BadRequestException('stockId must be a positive number');
    }

    const viewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_TECHNICAL_AI_EVENTS;

    const result = await this.queryEngine.executeSql<TechnicalAiEvent>`
      SELECT *
      FROM ${sql.raw(viewName)}
      WHERE stock_id = ${normalizedStockId}
      ORDER BY published_at DESC NULLS LAST, importance_score DESC NULLS LAST
      LIMIT ${normalizedLimit}
    `;

    return result.rows;
  }

  private toNullableNumber(value: unknown): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
}

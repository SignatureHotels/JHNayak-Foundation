/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * PortfolioHelperService — DB-dependent shared methods used across multiple
 * portfolio sub-services. Extracted so sub-services don't duplicate queries.
 */
import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { QueryEngine } from '../../../common/query-engine';
import {
  SCHEMA_NAMES,
  VIEW_NAMES,
} from '../../../common/database/constants';
import {
  resolveMarketTokensToDisplayLabels,
} from './portfolio-query-helpers';

@Injectable()
export class PortfolioHelperService {
  readonly logger = new Logger(PortfolioHelperService.name);

  private static readonly SHARED_PORTFOLIO_ID = 4;

  constructor(
    @Inject('DATABASE_CONNECTION') private readonly database: NodePgDatabase,
    private readonly queryEngine: QueryEngine
  ) {
    // Injected for DI-graph parity; queryEngine is used for all reads here.
    void this.database;
  }

  // ---------------------------------------------------------------------------
  // Market assignment resolution
  // ---------------------------------------------------------------------------

  async getAllowedMarkets(userId: number | undefined): Promise<string[] | null> {
    if (!userId) return null;

    const result = await this.queryEngine.executeSql`
      SELECT market_name FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_USER_TO_MARKET_MAPPING
      )}
      WHERE user_id = ${userId}
    `;
    const rawMarkets = result.rows.map((row: Record<string, unknown>) => (row as any).market_name);
    const markets = rawMarkets.flatMap((m) =>
      m
        ? (m as string)
            .split(',')
            .map((s: string) => s.trim())
            .filter((s: string) => !!s)
        : []
    );
    const finalMarkets =
      markets.includes('Global') || markets.length === 0 ? null : markets;
    return finalMarkets;
  }

  /** Distinct regions from `vw_stocks_details`. */
  async getVwStocksCountryCatalog(): Promise<
    { name: string; display_name: string }[]
  > {
    const catalogResult = await this.queryEngine.executeSql<{
      country_name: string;
      country_name_display: string;
    }>`
      SELECT DISTINCT v.country_name, v.country_name_display
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} v
      WHERE v.country_name IS NOT NULL
        AND TRIM(COALESCE(v.country_name_display, '')) != ''
      ORDER BY v.country_name_display ASC
    `;
    return catalogResult.rows.map((r) => ({
      name: r.country_name,
      display_name: (r.country_name_display || r.country_name).trim(),
    }));
  }

  /**
   * `null` = unrestricted (Global access). Non-null array = filter strictly to
   * these `country_name_display` values. Empty array = no catalog match → no rows.
   */
  async resolveAssignmentDisplayLabels(
    userId: number
  ): Promise<string[] | null> {
    const allowed = await this.getAllowedMarkets(userId);
    if (allowed === null) return null;
    const catalog = await this.getVwStocksCountryCatalog();
    return resolveMarketTokensToDisplayLabels(allowed, catalog);
  }

  // ---------------------------------------------------------------------------
  // Portfolio ownership / authorization
  // ---------------------------------------------------------------------------

  async getPortfolioOwnerId(portfolioId: number): Promise<number> {
    const result = await this.queryEngine.executeSql`
      SELECT user_id FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO
      )}
      WHERE portfolio_id = ${portfolioId}
    `;
    if (result.rows.length === 0) {
      throw new BadRequestException(
        `Portfolio with ID ${portfolioId} not found`
      );
    }
    return (result.rows[0] as Record<string, unknown>)['user_id'] as number;
  }

  /**
   * Private portfolios: owner or admin. Shared portfolio: any authenticated
   * user may mutate rows; admins bypass.
   */
  async assertPortfolioWriteAllowed(
    portfolioId: number,
    requestingUserId: number,
    role?: string
  ): Promise<void> {
    if (!portfolioId) {
      throw new BadRequestException('Portfolio ID is required');
    }
    if (role === 'admin') return;
    const ownerId = await this.getPortfolioOwnerId(portfolioId);
    if (
      portfolioId !== PortfolioHelperService.SHARED_PORTFOLIO_ID &&
      ownerId !== requestingUserId
    ) {
      throw new ForbiddenException(
        'You are not authorized to modify this portfolio'
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Sentiment reasons attachment (fallback for views that don't expose it)
  // ---------------------------------------------------------------------------

  async attachLatestSentimentReasons<
    T extends { stock_id?: number | null; sentiment_reasons?: unknown }
  >(rows: T[]): Promise<T[]> {
    if (rows.length === 0) return rows;

    const stockIds = Array.from(
      new Set(
        rows
          .map((row) => row.stock_id)
          .filter((id): id is number => typeof id === 'number')
      )
    );
    if (stockIds.length === 0) return rows;

    const latestSentimentRows = await this.queryEngine.executeSql<{
      stock_id: number;
      sentiment_reasons: unknown;
    }>`
      SELECT DISTINCT ON (stock_id)
        stock_id,
        sentiment_reasons
      FROM ${sql.raw(`${SCHEMA_NAMES.TRANSFORM_DB}.stocks_sentiment_analysis`)}
      WHERE stock_id IN (${sql.join(
        stockIds.map((id) => sql`${id}`),
        sql`, `
      )})
      ORDER BY stock_id, analyzed_at DESC
    `;

    const sentimentByStockId = new Map(
      latestSentimentRows.rows.map((row) => [row.stock_id, row.sentiment_reasons])
    );

    return rows.map((row) => {
      const fromTransform =
        typeof row.stock_id === 'number'
          ? sentimentByStockId.get(row.stock_id)
          : undefined;
      return {
        ...row,
        sentiment_reasons:
          fromTransform !== undefined && fromTransform !== null
            ? fromTransform
            : row.sentiment_reasons,
      };
    });
  }

  // ---------------------------------------------------------------------------
  // Market AI access guard
  // ---------------------------------------------------------------------------

  async assertUserCanAccessMarketAiAnalysis(
    userId: number,
    marketName: string,
    userRole: string | null
  ): Promise<void> {
    const role = (userRole ?? '').trim().toLowerCase();
    if (role === 'admin') return;

    const requested = (marketName || '').trim();
    if (!requested) {
      throw new BadRequestException('Market name is required');
    }
    if (requested.toLowerCase() === 'global') {
      throw new ForbiddenException(
        'Global market analysis is not available for your account.'
      );
    }

    const labels = await this.resolveAssignmentDisplayLabels(userId);
    if (!labels || labels.length === 0) {
      throw new ForbiddenException(
        'You do not have access to market analysis for this region.'
      );
    }

    const norm = (s: string) => s.trim().toLowerCase();
    const rq = norm(requested);
    const ok = labels.some((l) => norm(l) === rq);
    if (!ok) {
      throw new ForbiddenException(
        'You do not have access to market analysis for this region.'
      );
    }
  }
}

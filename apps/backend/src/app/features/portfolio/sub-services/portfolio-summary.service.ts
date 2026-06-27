/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * PortfolioSummaryService — portfolio & AI analysis summaries.
 * Covers: getPortfolioSummary, getPortfolioAiAnalysis, getUserPortfolios.
 */
import {
  BadRequestException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { QueryEngine } from '../../../common/query-engine';
import {
  SCHEMA_NAMES,
  VIEW_NAMES,
} from '../../../common/database/constants';
import {
  PortfolioSummary,
  PortfolioAiAnalysis,
} from '@ef-workspace/shared-utility';
import { SHARED_PORTFOLIO_ID } from './portfolio-query-helpers';

@Injectable()
export class PortfolioSummaryService {
  private readonly logger = new Logger(PortfolioSummaryService.name);

  constructor(private readonly queryEngine: QueryEngine) {}

  async getPortfolioSummary(
    portfolioId: number,
    userId?: number
  ): Promise<PortfolioSummary[]> {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');

    const numUserId = userId != null ? Number(userId) : NaN;
    const userScopeClause = Number.isFinite(numUserId)
      ? sql`AND p.user_id = ${numUserId}`
      : sql``;

    const portfolioSummary = await this.queryEngine
      .executeSql<PortfolioSummary>`
      SELECT
        p.user_id,
        p.portfolio_id,
        p.portfolio_name,
        COALESCE(p.total_value_local_curr, 0) AS total_value_local_curr,
        COALESCE(p.total_value_usd, 0) AS total_value_usd,
        COALESCE(p.daily_profit_loss_local_curr, 0) AS daily_profit_loss_local_curr,
        COALESCE(p.daily_profit_loss_usd, 0) AS daily_profit_loss_usd,
        COALESCE(p.total_return_pct, 0) AS total_return_pct,
        COALESCE(p.sentiment_index, 0) AS sentiment_index,
        COALESCE(p.holdings, 0)::int AS holdings,
        COALESCE(p.sector_count, 0)::int AS sector_count
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_SUMMARY)} p
      WHERE p.portfolio_id = ${portfolioId}
      ${userScopeClause}
      LIMIT 1
    `;

    const mRow = portfolioSummary.rows[0];
    if (!mRow) {
      const empty: PortfolioSummary = {
        ...(Number.isFinite(numUserId) ? { user_id: numUserId } : {}),
        portfolio_id: portfolioId,
        portfolio_name: '',
        total_value_local_curr: 0,
        total_value_usd: 0,
        daily_profit_loss_local_curr: 0,
        daily_profit_loss_usd: 0,
        total_return_pct: 0,
        sentiment_index: 0,
        holdings: 0,
        sector_count: 0,
      } as PortfolioSummary;
      return [empty];
    }
    return [mRow];
  }

  async getPortfolioAiAnalysis(
    portfolioId: number
  ): Promise<PortfolioAiAnalysis[]> {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');

    const result = await this.queryEngine.executeSql<PortfolioAiAnalysis>`
      SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_AI_ANALYSIS)}
      WHERE portfolio_id = ${portfolioId}
    `;
    return result.rows;
  }

  async getUserPortfolios(userId: number): Promise<any[]> {
    // Always include the shared Default portfolio (id=4) for every user,
    // even if the portfolio is owned by a different account (user_id=3).
    // We override user_id to the requesting user so the frontend recognises
    // it as theirs and can load its stocks / set activePortfolioId correctly.
    const view = sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO);
    const result = await this.queryEngine.executeSql`
      SELECT portfolio_id, portfolio_name, ${userId}::int AS user_id, created_at
      FROM ${view}
      WHERE user_id = ${userId}
      UNION
      SELECT portfolio_id, portfolio_name, ${userId}::int AS user_id, created_at
      FROM ${view}
      WHERE portfolio_id = ${SHARED_PORTFOLIO_ID}
      ORDER BY created_at ASC
    `;
    return result.rows;
  }
}

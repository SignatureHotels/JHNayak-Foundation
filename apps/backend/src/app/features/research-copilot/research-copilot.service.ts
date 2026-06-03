import { ForbiddenException, Injectable } from '@nestjs/common';
import { QueryEngine } from '../../common/query-engine';
import {
    CompanyExecutiveSummary,
    PromptSuggestion,
    CompanyGrowthHistory,
    UserPrompt,
    ResearchReport,
    ReportSharing,
} from '@ef-workspace/shared-utility';
import { sql } from 'drizzle-orm';
import { SCHEMA_NAMES, TABLE_NAMES } from '../../common/database/constants';
import axios from 'axios';

@Injectable()
export class ResearchCopilotService {
    constructor(private readonly queryEngine: QueryEngine) { }

    private normalizeUsername(username: string): string {
        return username.trim().toLowerCase();
    }

    async assertSessionBelongsToUser(
        sessionId: string | undefined,
        username: string
    ): Promise<void> {
        const normalizedSessionId = sessionId?.trim();
        if (!normalizedSessionId) {
            return;
        }

        const normalizedUsername = this.normalizeUsername(username);
        const [stockResult, portfolioResult] = await Promise.all([
            this.queryEngine.executeSql<{ user_id: string }>`
                SELECT DISTINCT user_id
                FROM ${sql.raw('semantic_db.vw_stock_copilot_chat_history')}
                WHERE session_id = ${normalizedSessionId}
            `,
            this.queryEngine.executeSql<{ user_id: string }>`
                SELECT DISTINCT user_id
                FROM ${sql.raw('semantic_db.vw_portfolio_copilot_chat_history')}
                WHERE session_id = ${normalizedSessionId}
            `,
        ]);

        const owners = [...stockResult.rows, ...portfolioResult.rows]
            .map((row) => String(row.user_id || '').trim().toLowerCase())
            .filter(Boolean);

        if (owners.some((owner) => owner !== normalizedUsername)) {
            throw new ForbiddenException(
                'You can only access chat sessions associated with your account'
            );
        }
    }

    async getCompanyExecutiveSummary(
        stockId: number
    ): Promise<CompanyExecutiveSummary[]> {
        const result = await this.queryEngine
            .executeSql<CompanyExecutiveSummary>`SELECT * FROM ${sql.raw(
                'semantic_db.vw_company_executive_summary'
            )} WHERE stock_id = ${stockId}`;

        return result.rows;
    }

    async getPromptSuggestions(
        stockId: number
    ): Promise<PromptSuggestion[]> {
        const result = await this.queryEngine
            .executeSql<PromptSuggestion>`SELECT * FROM ${sql.raw(
                'semantic_db.vw_research_copilot_prompt_suggestions'
            )} WHERE stock_id = ${stockId}`;

        return result.rows;
    }

    async getCompanyGrowthHistory(
        stockId: number
    ): Promise<CompanyGrowthHistory[]> {
        const result = await this.queryEngine
            .executeSql<CompanyGrowthHistory>`SELECT * FROM ${sql.raw(
                'semantic_db.vw_company_growth_history'
            )} WHERE stock_id = ${stockId}`;

        return result.rows;
    }

    async getUserPrompts(stockId: number): Promise<UserPrompt[]> {
        const result = await this.queryEngine
            .executeSql<UserPrompt>`SELECT * FROM ${sql.raw(
                'semantic_db.vw_research_copilot_user_prompts'
            )} WHERE stock_id = ${stockId}`;

        return result.rows;
    }

    async getResearchReports(promptId: number): Promise<ResearchReport[]> {
        const result = await this.queryEngine
            .executeSql<ResearchReport>`SELECT * FROM ${sql.raw(
                'semantic_db.vw_research_copilot_reports'
            )} WHERE prompt_id = ${promptId}`;

        return result.rows;
    }

    async getReportSharing(reportId: number): Promise<ReportSharing[]> {
        const result = await this.queryEngine
            .executeSql<ReportSharing>`SELECT * FROM ${sql.raw(
                'semantic_db.vw_research_copilot_report_sharing'
            )} WHERE report_id = ${reportId}`;

        return result.rows;
    }

    async getStockChatHistory(
        stockId: number,
        limit?: number,
        offset?: number,
        sessionId?: string,
        username?: string
    ): Promise<import('@ef-workspace/shared-utility').StockCopilotChatHistory[]> {
        const defaultLimit = limit || 500;
        const defaultOffset = offset || 0;

        const conditions = [sql`stock_id = ${stockId}`];
        if (username) {
            conditions.push(sql`LOWER(user_id) = ${this.normalizeUsername(username)}`);
        }
        if (sessionId) {
            conditions.push(sql`session_id = ${sessionId}`);
        }
        const whereClause = sql.join(conditions, sql` AND `);

        const result = await this.queryEngine
            .executeSql<import('@ef-workspace/shared-utility').StockCopilotChatHistory>`
            SELECT * FROM ${sql.raw('semantic_db.vw_stock_copilot_chat_history')}
            WHERE ${whereClause}
            ORDER BY message_time DESC
            LIMIT ${defaultLimit} OFFSET ${defaultOffset}
        `;

        return result.rows;
    }

    async getPortfolioChatHistory(
        limit?: number,
        offset?: number,
        sessionId?: string,
        username?: string
    ): Promise<
        import('@ef-workspace/shared-utility').PortfolioCopilotChatHistory[]
    > {
        const defaultLimit = limit || 500;
        const defaultOffset = offset || 0;

        const conditions = [sql`1=1`];
        if (username) {
            conditions.push(sql`LOWER(user_id) = ${this.normalizeUsername(username)}`);
        }
        if (sessionId) {
            conditions.push(sql`session_id = ${sessionId}`);
        }
        const whereClause = sql.join(conditions, sql` AND `);

        const result = await this.queryEngine
            .executeSql<import('@ef-workspace/shared-utility').PortfolioCopilotChatHistory>`
            SELECT * FROM ${sql.raw('semantic_db.vw_portfolio_copilot_chat_history')}
            WHERE ${whereClause}
            ORDER BY message_time DESC
            LIMIT ${defaultLimit} OFFSET ${defaultOffset}
        `;

        return result.rows;
    }

    async deleteChatSession(sessionId: string, username: string): Promise<void> {
        await this.assertSessionBelongsToUser(sessionId, username);
        const normalizedUsername = this.normalizeUsername(username);

        // Delete from base tables as views might have permission restrictions or not be auto-deletable
        await this.queryEngine.executeSql`
            DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCK_COPILOT_CHAT_HISTORY)} 
            WHERE session_id = ${sessionId}
              AND LOWER(user_id) = ${normalizedUsername}
        `;

        await this.queryEngine.executeSql`
            DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_COPILOT_CHAT_HISTORY)} 
            WHERE session_id = ${sessionId}
              AND LOWER(user_id) = ${normalizedUsername}
        `;
    }

    async getStockReportStream(stockId: number, date: string) {
        const baseUrl = process.env.EXECUTIVE_SUMMARY_STOCK_REPORT_URL;
        const apiKey = process.env.EXECUTIVE_SUMMARY_STOCK_REPORT_API;

        if (!baseUrl) {
            throw new Error(
                'EXECUTIVE_SUMMARY_STOCK_REPORT_URL environment variable is not defined'
            );
        }

        // Remove trailing slash if any
        const cleanBaseUrl = baseUrl.replace(/\/$/, '');
        const url = `${cleanBaseUrl}/get-report`;

        try {
            const response = await axios.get(url, {
                params: {
                    date: date,
                    stock_id: stockId,
                },
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'ngrok-skip-browser-warning': 'true',
                },
                responseType: 'stream',
                timeout: 60000,
                // Disable automatic redirects to capture X-Report-Date headers and manually handle S3 redirection
                maxRedirects: 0,
                validateStatus: (status) => status >= 200 && status < 400,
            });
            return response;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            console.error(
                `Error fetching stock report stream for stock ${stockId}: ${errorMessage}`
            );
            throw error;
        }
    }
}

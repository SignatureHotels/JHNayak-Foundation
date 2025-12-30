import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { QueryEngine } from '../../common/query-engine';
import { sql } from 'drizzle-orm';
import { CompanyTranscript, CompanyTranscriptSection, MarketIndexes } from '@ef-workspace/shared-utility';
import {
    SCHEMA_NAMES,
    VIEW_NAMES,
    TABLE_NAMES
} from '../../common/database/constants';

@Injectable()
export class TranscriptsService {
    constructor(private readonly queryEngine: QueryEngine) { }

    async getTranscriptsByTicker(ticker: string): Promise<CompanyTranscript[]> {
        try {
            const transcripts = await this.queryEngine.executeSql<CompanyTranscript>`
                SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_COMPANY_TRANSCRIPTS)}
                WHERE ticker = ${ticker}
                ORDER BY call_date DESC
            `;
            return transcripts.rows;
        } catch (error) {
            console.error('Error fetching transcripts:', error);
            throw new InternalServerErrorException('Failed to fetch transcripts');
        }
    }

    async getTranscriptsByStockId(stockId: number): Promise<CompanyTranscript[]> {
        try {
            const transcripts = await this.queryEngine.executeSql<CompanyTranscript>`
                SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_COMPANY_TRANSCRIPTS)}
                WHERE stock_id = ${stockId}
                ORDER BY call_date DESC
            `;
            return transcripts.rows;
        } catch (error) {
            console.error('Error fetching transcripts by stockId:', error);
            throw new InternalServerErrorException('Failed to fetch transcripts');
        }
    }

    async getTranscriptContent(ticker: string, quarter: string, year: number, transcriptId?: number, stockId?: number): Promise<CompanyTranscriptSection[]> {
        try {
            if (transcriptId) {
                const sections = await this.queryEngine.executeSql<CompanyTranscriptSection>`
                    SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_COMPANY_TRANSCRIPT_SECTIONS)}
                    WHERE transcript_id = ${transcriptId}
                    ORDER BY display_order ASC
                `;
                return sections.rows;
            }

            if (stockId) {
                const sections = await this.queryEngine.executeSql<CompanyTranscriptSection>`
                    SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_COMPANY_TRANSCRIPT_SECTIONS)}
                    WHERE stock_id = ${stockId}
                    AND quarter = ${quarter}
                    AND fiscal_year = ${year}
                    ORDER BY display_order ASC
                `;
                return sections.rows;
            }

            const sections = await this.queryEngine.executeSql<CompanyTranscriptSection>`
                SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_COMPANY_TRANSCRIPT_SECTIONS)}
                WHERE stock_id = (SELECT stock_id FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} WHERE ticker = ${ticker})
                AND quarter = ${quarter}
                AND fiscal_year = ${year}
                ORDER BY display_order ASC
            `;
            return sections.rows;
        } catch (error) {
            console.error('Error fetching transcript content:', error);
            throw new InternalServerErrorException('Failed to fetch transcript content');
        }
    }

    async getStockMarketIndexes(): Promise<MarketIndexes[]> {
        try {
            const indexes = await this.queryEngine.executeSql<MarketIndexes>`
                SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_MARKET_INDEXES)}
                ORDER BY index_name ASC
            `;
            return indexes.rows;
        } catch (error) {
            console.error('Error fetching stock market indexes:', error);
            throw new InternalServerErrorException('Failed to fetch stock market indexes');
        }
    }
}

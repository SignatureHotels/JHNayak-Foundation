import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { QueryEngine } from '../../common/query-engine';
import { sql } from 'drizzle-orm';
import { CompanyReport, CompanyReportSection } from '@ef-workspace/shared-utility';
import {
    SCHEMA_NAMES,
    VIEW_NAMES,
    TABLE_NAMES
} from '../../common/database/constants';

@Injectable()
export class ReportsService {
    constructor(private readonly queryEngine: QueryEngine) { }

    async getReports(ticker: string, reportType?: string, fiscalYear?: number): Promise<CompanyReport[]> {
        try {
            const rType = reportType || null;
            const fYear = fiscalYear || null;

            const reports = await this.queryEngine.executeSql<CompanyReport>`
                SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_COMPANY_REPORTS)}
                WHERE stock_id = (SELECT stock_id FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} WHERE ticker = ${ticker} LIMIT 1)
                AND (${rType}::text IS NULL OR report_type = ${rType})
                AND (${fYear}::int IS NULL OR fiscal_year = ${fYear})
                ORDER BY created_at DESC
            `;
            return reports.rows;
        } catch (error) {
            console.error('Error fetching reports:', error);
            throw new InternalServerErrorException('Failed to fetch company reports');
        }
    }

    async getReportSections(reportId: number): Promise<CompanyReportSection[]> {
        try {
            const sections = await this.queryEngine.executeSql<CompanyReportSection>`
                SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_COMPANY_REPORT_SECTIONS)}
                WHERE report_id = ${reportId}
                ORDER BY display_order ASC
            `;
            return sections.rows;
        } catch (error) {
            console.error('Error fetching report sections:', error);
            throw new InternalServerErrorException('Failed to fetch company report sections');
        }
    }
}

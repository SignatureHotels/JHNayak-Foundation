import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { QueryEngine } from '../../common/query-engine';
import { sql } from 'drizzle-orm';
import { CompanyReport, CompanyReportSection } from '@ef-workspace/shared-utility';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import {
    SCHEMA_NAMES,
    VIEW_NAMES,
    TABLE_NAMES
} from '../../common/database/constants';

@Injectable()
export class ReportsService {
    private readonly logger = new Logger(ReportsService.name);
    private readonly baseUrl: string;

    constructor(
        private readonly queryEngine: QueryEngine,
        private readonly httpService: HttpService,
        private readonly configService: ConfigService
    ) {
        this.baseUrl = this.configService.get<string>('REPORTS_GENARATION_URL') || '';

        if (!this.baseUrl) {
            this.logger.warn('REPORTS_GENARATION_URL is not defined in the configuration');
        }
    }

    private getHeaders() {
        return {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true',
        };
    }

    async generateReport(stockId: number, forceRefresh = false, reportDate?: string) {
        const url = `${this.baseUrl}/api/generate-report`;

        // The new Lambda endpoint primarily expects stock_id and force_refresh
        const payload = {
            stock_id: stockId,
            force_refresh: forceRefresh,
        };

        try {
            this.logger.log(`Triggering report generation for stock ${stockId} at ${url}`);

            const { data } = await firstValueFrom(
                this.httpService.post(url, payload, {
                    headers: this.getHeaders(),
                    timeout: 300000, // 5 minutes timeout for synchronous Lambda execution
                })
            );

            this.logger.log(`Report generation response for stock ${stockId}: ${JSON.stringify(data)}`);
            return data;
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            const errorStack = error instanceof Error ? error.stack : undefined;

            this.logger.error(`Error in generateReport for stock ${stockId}: ${errorMessage}`, errorStack);

            // Specific handling for timeouts
            if (errorMessage.includes('timeout')) {
                return {
                    status: 'complete', // Return complete to stop the frontend spinner and trigger a refresh
                    message: 'Report generation is taking longer than expected. Please check the reports list in a few moments.',
                };
            }

            throw new InternalServerErrorException('Failed to trigger report generation');
        }
    }

    async deleteReport(reportId: number) {
        try {
            await this.queryEngine.executeSql`
                DELETE FROM ingest_db.stocks_company_reports
                WHERE report_id = ${reportId}
            `;
            return { success: true };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            this.logger.error(`Error deleting report ${reportId}: ${errorMessage}`);
            throw new InternalServerErrorException('Failed to delete report');
        }
    }

    async getJobStatus(jobId: string) {
        const url = `${this.baseUrl}/api/job/${jobId}`;

        try {
            const { data } = await firstValueFrom(
                this.httpService.get(url, { headers: this.getHeaders() })
            );
            return data;
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            const errorStack = error instanceof Error ? error.stack : undefined;
            this.logger.error(`Error in getJobStatus for job ${jobId}: ${errorMessage}`, errorStack);
            throw new InternalServerErrorException('Failed to fetch job status');
        }
    }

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
        } catch {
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
        } catch {
            throw new InternalServerErrorException('Failed to fetch company report sections');
        }
    }
}

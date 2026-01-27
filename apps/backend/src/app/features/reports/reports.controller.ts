import { Controller, Get, Param, Query, InternalServerErrorException, Header, Post, Body, Delete } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsPdfService } from './reports-pdf.service';
import { CompanyReport, CompanyReportSection } from '@ef-workspace/shared-utility';

@Controller('reports')
export class ReportsController {
    constructor(
        private readonly reportsService: ReportsService,
        private readonly reportsPdfService: ReportsPdfService
    ) { }

    @Post('generate')
    async generateReport(
        @Body() body: { stock_id: number; force_refresh?: boolean; report_date?: string }
    ) {
        return this.reportsService.generateReport(body.stock_id, body.force_refresh, body.report_date);
    }

    @Get('job/:jobId')
    async getJobStatus(
        @Param('jobId') jobId: string
    ) {
        return this.reportsService.getJobStatus(jobId);
    }

    @Delete(':reportId')
    async deleteReport(
        @Param('reportId') reportId: number
    ) {
        return this.reportsService.deleteReport(reportId);
    }

    @Get('pdf-url')
    @Header('Cache-Control', 'no-store')
    async getPdfUrl(
        @Query('path') filePath: string
    ): Promise<{ pdf_url: string }> {
        if (!filePath) {
            throw new InternalServerErrorException('File path is required');
        }
        const result = await this.reportsPdfService.getSignedPdfUrl(filePath);
        return result;
    }

    @Get(':ticker')
    async getReports(
        @Param('ticker') ticker: string,
        @Query('report_type') reportType?: string,
        @Query('fiscal_year') fiscalYear?: number
    ): Promise<CompanyReport[]> {
        return this.reportsService.getReports(ticker, reportType, fiscalYear ? Number(fiscalYear) : undefined);
    }

    @Get('sections/:reportId')
    async getReportSections(
        @Param('reportId') reportId: number
    ): Promise<CompanyReportSection[]> {
        return this.reportsService.getReportSections(reportId);
    }
}

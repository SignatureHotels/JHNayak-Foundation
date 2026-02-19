import { Controller, Get, Param, Query, Delete, ParseIntPipe, Res } from '@nestjs/common';
import { ResearchCopilotService } from './research-copilot.service';
import {
    CompanyExecutiveSummary,
    PromptSuggestion,
    CompanyGrowthHistory,
    UserPrompt,
    ResearchReport,
    ReportSharing,
} from '@ef-workspace/shared-utility';
import type { Response } from 'express';

@Controller('research-copilot')
export class ResearchCopilotController {
    constructor(private readonly service: ResearchCopilotService) { }

    @Get('executive-summary/:stockId')
    async getCompanyExecutiveSummary(
        @Param('stockId') stockId: number
    ): Promise<CompanyExecutiveSummary[]> {
        return this.service.getCompanyExecutiveSummary(stockId);
    }

    @Get('prompt-suggestions/:stockId')
    async getPromptSuggestions(
        @Param('stockId') stockId: number
    ): Promise<PromptSuggestion[]> {
        return this.service.getPromptSuggestions(stockId);
    }

    @Get('growth-history/:stockId')
    async getCompanyGrowthHistory(
        @Param('stockId') stockId: number
    ): Promise<CompanyGrowthHistory[]> {
        return this.service.getCompanyGrowthHistory(stockId);
    }

    @Get('user-prompts/:stockId')
    async getUserPrompts(
        @Param('stockId') stockId: number
    ): Promise<UserPrompt[]> {
        return this.service.getUserPrompts(stockId);
    }

    @Get('reports/:promptId')
    async getResearchReports(
        @Param('promptId') promptId: number
    ): Promise<ResearchReport[]> {
        return this.service.getResearchReports(promptId);
    }

    @Get('report-sharing/:reportId')
    async getReportSharing(
        @Param('reportId') reportId: number
    ): Promise<ReportSharing[]> {
        return this.service.getReportSharing(reportId);
    }

    @Get('history/:stockId')
    async getStockChatHistory(
        @Param('stockId') stockId: number,
        @Query('limit') limit?: number,
        @Query('offset') offset?: number,
        @Query('sessionId') sessionId?: string,
        @Query('username') username?: string
    ): Promise<import('@ef-workspace/shared-utility').StockCopilotChatHistory[]> {
        return this.service.getStockChatHistory(stockId, limit, offset, sessionId, username);
    }

    @Get('history/portfolio/global')
    async getPortfolioChatHistory(
        @Query('limit') limit?: number,
        @Query('offset') offset?: number,
        @Query('sessionId') sessionId?: string,
        @Query('username') username?: string
    ): Promise<
        import('@ef-workspace/shared-utility').PortfolioCopilotChatHistory[]
    > {
        return this.service.getPortfolioChatHistory(limit, offset, sessionId, username);
    }

    @Delete('history/:sessionId')
    async deleteChatSession(
        @Param('sessionId') sessionId: string
    ): Promise<void> {
        return this.service.deleteChatSession(sessionId);
    }

    @Get('get-report')
    async getStockReport(
        @Query('stockId', ParseIntPipe) stockId: number,
        @Query('date') date: string,
        @Res() res: Response
    ) {
        try {
            const streamResponse = await this.service.getStockReportStream(stockId, date);

            // Set headers for PDF display
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'inline; filename="report.pdf"');

            // Handle errors on the stream to prevent process crashes
            streamResponse.data.on('error', (err: Error) => {
                console.error('Stream error:', err);
                if (!res.headersSent) {
                    res.status(500).send('Error in stream');
                }
                res.end();
            });

            // Pipe the data from axios stream to the client response
            streamResponse.data.pipe(res);
        } catch (error) {
            console.error('Error in getStockReport controller:', error);
            if (!res.headersSent) {
                res.status(500).send('Error fetching report');
            }
        }
    }
}

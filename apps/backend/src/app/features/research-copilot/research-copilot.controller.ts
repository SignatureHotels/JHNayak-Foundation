import {
    Controller,
    Get,
    Param,
    Query,
    Delete,
    ParseIntPipe,
    Res,
    Request,
    UnauthorizedException,
} from '@nestjs/common';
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
import axios from 'axios';

type AuthenticatedRequest = {
    user?: {
        email?: string;
        sub?: unknown;
        role?: string;
    };
};

@Controller('research-copilot')
export class ResearchCopilotController {
    constructor(private readonly service: ResearchCopilotService) { }

    private requireAuthenticatedEmail(req: AuthenticatedRequest): string {
        const email = req.user?.email?.trim().toLowerCase();
        if (!email) {
            throw new UnauthorizedException('Authenticated user email is required');
        }
        return email;
    }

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
        @Request() req: AuthenticatedRequest,
        @Query('limit') limit?: number,
        @Query('offset') offset?: number,
        @Query('sessionId') sessionId?: string,
        @Query('username') _username?: string
    ): Promise<import('@ef-workspace/shared-utility').StockCopilotChatHistory[]> {
        const username = this.requireAuthenticatedEmail(req);
        return this.service.getStockChatHistory(stockId, limit, offset, sessionId, username);
    }

    @Get('history/portfolio/global')
    async getPortfolioChatHistory(
        @Request() req: AuthenticatedRequest,
        @Query('limit') limit?: number,
        @Query('offset') offset?: number,
        @Query('sessionId') sessionId?: string,
        @Query('username') _username?: string
    ): Promise<
        import('@ef-workspace/shared-utility').PortfolioCopilotChatHistory[]
    > {
        const username = this.requireAuthenticatedEmail(req);
        return this.service.getPortfolioChatHistory(limit, offset, sessionId, username);
    }

    @Delete('history/:sessionId')
    async deleteChatSession(
        @Param('sessionId') sessionId: string,
        @Request() req: AuthenticatedRequest
    ): Promise<void> {
        const username = this.requireAuthenticatedEmail(req);
        return this.service.deleteChatSession(sessionId, username);
    }

    @Get('get-report')
    async getStockReport(
        @Query('stockId', ParseIntPipe) stockId: number,
        @Query('date') date: string,
        @Res() res: Response
    ): Promise<void> {
        try {
            let streamResponse = await this.service.getStockReportStream(stockId, date);

            // Metadata headers captured from the 302 or initial 200 response
            const metadataHeaders = [
                'x-report-date',
                'x-requested-date',
                'x-report-date-note',
                'X-Report-Date',
                'X-Requested-Date',
                'X-Report-Date-Note'
            ];

            const setMetadataHeaders = (sourceHeaders: any) => {
                metadataHeaders.forEach(header => {
                    const value = sourceHeaders[header] || sourceHeaders[header.toLowerCase()];
                    if (value) {
                        res.setHeader(header, value);
                    }
                });
            };

            // Handle 302 Redirect (S3 Presigned URL)
            if (streamResponse.status === 302 || streamResponse.status === 301) {
                const s3Url = streamResponse.headers.location;

                if (!s3Url) {
                    res.status(500).json({ detail: 'Redirect location missing from report service' });
                    return;
                }

                // IMPORTANT: Capture metadata headers from the 302 response before we follow it
                setMetadataHeaders(streamResponse.headers);

                // IMPORTANT: Create a NEW request to S3 WITHOUT the Authorization header
                try {
                    streamResponse = await axios.get(s3Url, {
                        responseType: 'stream',
                        timeout: 60000,
                        // DO NOT include Authorization header here to avoid S3 SignatureMismatch
                        headers: {
                            'ngrok-skip-browser-warning': 'true',
                        }
                    });
                } catch (s3Error: any) {
                    console.error('Error fetching redirected S3 report:', s3Error.message);
                    res.status(502).json({ detail: 'Failed to retrieve report from storage' });
                    return;
                }
            } else {
                // For 200 OK responses (direct from Lambda), set metadata headers directly
                setMetadataHeaders(streamResponse.headers);
            }

            // Set final PDF headers
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'inline; filename="report.pdf"');

            // Handle errors on the final stream to prevent process crashes
            streamResponse.data.on('error', (err: Error) => {
                console.error('Stream error:', err);
                if (!res.headersSent) {
                    res.status(500).json({ detail: 'Error in report stream' });
                }
                res.end();
            });

            // Pipe the data from axios stream to the client response
            streamResponse.data.pipe(res);
        } catch (error: any) {
            console.error('Error in getStockReport controller:', error);

            if (res.headersSent) {
                return;
            }

            // Handle structured error responses from the AWS endpoint (400, 404)
            if (error.response && (error.response.status === 400 || error.response.status === 404)) {
                if (error.response.data && typeof error.response.data.on === 'function') {
                    let errorData = '';
                    error.response.data.on('data', (chunk: Buffer) => {
                        errorData += chunk.toString();
                    });
                    error.response.data.on('end', () => {
                        try {
                            const parsed = JSON.parse(errorData);
                            res.status(error.response.status).json(parsed);
                        } catch (e) {
                            res.status(error.response.status).json({ detail: errorData || 'Report service error' });
                        }
                    });
                    return;
                }

                res.status(error.response.status).json(error.response.data || { detail: 'Report not found' });
                return;
            }

            res.status(500).json({ detail: 'Error fetching report' });
        }
    }
}

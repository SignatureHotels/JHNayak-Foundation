import {
    Body,
    Controller,
    Param,
    Post,
    Res,
    StreamableFile,
    Get,
    Request,
    UnauthorizedException,
} from '@nestjs/common';
import { AiIntegrationService } from './ai-integration.service';
import type { ChatRequestPayload } from '@ef-workspace/shared-utility';
import type { Response } from 'express';

type AuthenticatedRequest = {
    headers?: {
        authorization?: string | string[];
    };
    user?: {
        email?: string;
        sub?: unknown;
        role?: string;
    };
};

@Controller('ai-integration')
export class AiIntegrationController {
    constructor(private readonly aiIntegrationService: AiIntegrationService) { }

    private requireAuthenticatedEmail(req: AuthenticatedRequest): string {
        const email = req.user?.email?.trim().toLowerCase();
        if (!email) {
            throw new UnauthorizedException('Authenticated user email is required');
        }
        return email;
    }

    private requireBearerToken(req: AuthenticatedRequest): string {
        const authHeader = req.headers?.authorization;
        if (!authHeader || Array.isArray(authHeader)) {
            throw new UnauthorizedException('Authenticated bearer token is required');
        }

        const [scheme, token] = authHeader.split(' ');
        if (scheme?.toLowerCase() !== 'bearer' || !token) {
            throw new UnauthorizedException('Authenticated bearer token is required');
        }

        return token;
    }

    // Old chat endpoints removed in favor of /chat/stream


    // Sync Chat (Returns full JSON response)
    @Post('chat')
    async postChatSync(
        @Body() payload: ChatRequestPayload,
        @Request() req: AuthenticatedRequest
    ): Promise<any> {
        console.log(`[AiIntegrationController] postChatSync (synchronous) request received`);
        return this.aiIntegrationService.postChatSync(
            payload,
            this.requireAuthenticatedEmail(req),
            this.requireBearerToken(req)
        );
    }

    // Streaming Chat (SSE)
    @Post('chat/stream')
    async postChatSentiment(
        @Body() payload: ChatRequestPayload,
        @Request() req: AuthenticatedRequest,
        @Res({ passthrough: true }) res: Response
    ): Promise<StreamableFile> {
        console.log(`[AiIntegrationController] postChatSentiment (streaming) request received`);
        const stream = await this.aiIntegrationService.postChatSentiment(
            payload,
            this.requireAuthenticatedEmail(req),
            this.requireBearerToken(req)
        );

        res.set({
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'X-Accel-Buffering': 'no'
        });

        return new StreamableFile(stream);
    }
    @Get('chat/data/:filename')
    async getChatData(
        @Param('filename') filename: string,
        @Request() req: AuthenticatedRequest
    ): Promise<any> {
        return this.aiIntegrationService.getChatData(
            filename,
            this.requireBearerToken(req)
        );
    }
}

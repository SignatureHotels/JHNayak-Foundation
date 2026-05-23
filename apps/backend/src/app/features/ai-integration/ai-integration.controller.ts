import { Body, Controller, Param, Post, Res, StreamableFile, Get } from '@nestjs/common';
import { AiIntegrationService } from './ai-integration.service';
import type { ChatRequestPayload } from '@ef-workspace/shared-utility';
import type { Response } from 'express';

@Controller('ai-integration')
export class AiIntegrationController {
    constructor(private readonly aiIntegrationService: AiIntegrationService) { }

    // Old chat endpoints removed in favor of /chat/stream


    // Sync Chat (Returns full JSON response)
    @Post('chat')
    async postChatSync(
        @Body() payload: ChatRequestPayload
    ): Promise<any> {
        console.log(`[AiIntegrationController] postChatSync (synchronous) request received`);
        return this.aiIntegrationService.postChatSync(payload);
    }

    // Streaming Chat (SSE)
    @Post('chat/stream')
    async postChatSentiment(
        @Body() payload: ChatRequestPayload,
        @Res({ passthrough: true }) res: Response
    ): Promise<StreamableFile> {
        console.log(`[AiIntegrationController] postChatSentiment (streaming) request received`);
        const stream = await this.aiIntegrationService.postChatSentiment(payload);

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
        @Param('filename') filename: string
    ): Promise<any> {
        return this.aiIntegrationService.getChatData(filename);
    }
}

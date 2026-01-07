import { Body, Controller, Param, Post } from '@nestjs/common';
import { AiIntegrationService } from './ai-integration.service';
import type { ChatRequestPayload, ChatResponse } from '@ef-workspace/shared-utility';

@Controller('ai-integration')
export class AiIntegrationController {
    constructor(private readonly aiIntegrationService: AiIntegrationService) { }

    @Post('chat/global')
    async postGlobalChat(
        @Body() payload: ChatRequestPayload
    ): Promise<ChatResponse> {
        return this.aiIntegrationService.postGlobalChat(payload);
    }

    @Post('chat/stock/:stockId')
    async postStockChat(
        @Param('stockId') stockId: number,
        @Body() payload: ChatRequestPayload
    ): Promise<ChatResponse> {
        console.log(`[AiIntegrationController] postStockChat request received for stock ${stockId}`);
        return this.aiIntegrationService.postStockChat(stockId, payload);
    }

    @Post('chat/sentiment')
    async postChatSentiment(
        @Body() payload: ChatRequestPayload
    ): Promise<ChatResponse> {
        console.log(`[AiIntegrationController] postChatSentiment request received`);
        return this.aiIntegrationService.postChatSentiment(payload);
    }
}

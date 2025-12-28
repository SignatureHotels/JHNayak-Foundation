import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { ChatRequestPayload, ChatResponse } from '@ef-workspace/shared-utility';

@Injectable()
export class AiIntegrationService {
    private readonly logger = new Logger(AiIntegrationService.name);
    private readonly baseUrl: string;

    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService
    ) {
        this.baseUrl = this.configService.get<string>('CHATBOT_API_URL') || '';
        if (!this.baseUrl) {
            this.logger.warn(
                'CHATBOT_API_URL is not defined. AI features will not work.'
            );
        }
    }

    private getHeaders() {
        return {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true',
        };
    }

    async postGlobalChat(payload: ChatRequestPayload): Promise<ChatResponse> {
        const url = `${this.baseUrl}/chat/global`;
        this.logger.log(`Calling Endpoint: ${url} with payload: ${JSON.stringify(payload)}`);
        try {
            const { data } = await firstValueFrom(
                this.httpService.post<ChatResponse>(url, payload, { headers: this.getHeaders() })
            );
            return data;
        } catch (error: any) {
            this.logger.error(`Error in postGlobalChat: ${error.message}`, error.stack);
            if (error.response) {
                this.logger.error(`External API Response: ${JSON.stringify(error.response.data)}`);
            }
            throw error;
        }
    }

    async postStockChat(
        stockId: number,
        payload: ChatRequestPayload
    ): Promise<ChatResponse> {
        const url = `${this.baseUrl}/chat/stock/${stockId}`;
        try {
            const { data } = await firstValueFrom(
                this.httpService.post<ChatResponse>(url, payload, { headers: this.getHeaders() })
            );
            return data;
        } catch (error: any) {
            this.logger.error(
                `Error in postStockChat for stock ${stockId}: ${error.message}`,
                error.stack
            );
            throw error;
        }
    }

    async postChatSentiment(
        payload: ChatRequestPayload
    ): Promise<ChatResponse> {
        const url = `${this.baseUrl}/rag/chat/sentiment`;
        try {
            const { data } = await firstValueFrom(
                this.httpService.post<ChatResponse>(url, payload, { headers: this.getHeaders() })
            );
            return data;
        } catch (error: any) {
            this.logger.error(`Error in postChatSentiment: ${error.message}`, error.stack);
            throw error;
        }
    }
}

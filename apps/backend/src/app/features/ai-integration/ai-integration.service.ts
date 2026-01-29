import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { ChatRequestPayload, ChatResponse } from '@ef-workspace/shared-utility';
import { QueryEngine } from '../../common/query-engine';

@Injectable()
export class AiIntegrationService {
    private readonly logger = new Logger(AiIntegrationService.name);
    private readonly baseUrl: string;

    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
        private readonly queryEngine: QueryEngine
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
        const url = `${this.baseUrl}/rag/chat/global`;
        const startTime = Date.now();
        this.logger.log(`Calling Endpoint: ${url} with payload: ${JSON.stringify(payload)}`);
        try {
            const { data } = await firstValueFrom(
                this.httpService.post<ChatResponse>(url, payload, { headers: this.getHeaders() })
            );
            const duration = Date.now() - startTime;
            this.logger.log(`[ExternalAI] postGlobalChat completed in ${duration}ms`);

            const responseData = data as any;
            return {
                answer: responseData.answer,
                causality_analysis: responseData.causality_analysis,
                source_urls: responseData.source_urls || responseData.sources,
                main_source_urls: responseData.main_source_urls,
                sentiment_analysis: responseData.sentiment_analysis,
                chat_data_filename: responseData.chat_data_filename
            };
        } catch (error: any) {
            const duration = Date.now() - startTime;
            this.logger.error(`Error in postGlobalChat after ${duration}ms: ${error.message}`, error.stack);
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
        const url = `${this.baseUrl}/rag/chat/stock`;
        const startTime = Date.now();
        this.logger.log(`[ExternalAI] Requesting postStockChat for stock ${stockId}`);
        try {
            const { data } = await firstValueFrom(
                this.httpService.post<ChatResponse>(url, payload, { headers: this.getHeaders() })
            );
            const duration = Date.now() - startTime;
            this.logger.log(`[ExternalAI] postStockChat completed in ${duration}ms`);

            const responseData = data as any;
            return {
                answer: responseData.answer,
                causality_analysis: responseData.causality_analysis,
                source_urls: responseData.source_urls || responseData.sources,
                main_source_urls: responseData.main_source_urls,
                sentiment_analysis: responseData.sentiment_analysis,
                chat_data_filename: responseData.chat_data_filename
            };
        } catch (error: any) {
            const duration = Date.now() - startTime;
            this.logger.error(
                `Error in postStockChat for stock ${stockId} after ${duration}ms: ${error.message}`,
                error.stack
            );
            throw error;
        }
    }

    async postChatSentiment(
        payload: ChatRequestPayload
    ): Promise<ChatResponse> {
        const url = `${this.baseUrl}/rag/chat/sentiment`;
        const startTime = Date.now();
        this.logger.log(`[ExternalAI] Requesting postChatSentiment`);
        try {
            const { data } = await firstValueFrom(
                this.httpService.post<ChatResponse>(url, payload, { headers: this.getHeaders() })
            );
            const duration = Date.now() - startTime;
            this.logger.log(`[ExternalAI] postChatSentiment completed in ${duration}ms`);

            // Persistence is handled automatically by external system
            const responseData = data as any;
            // Ensure we return the full metadata structure expected by frontend
            return {
                answer: responseData.answer,
                causality_analysis: responseData.causality_analysis,
                source_urls: responseData.source_urls || responseData.sources,
                main_source_urls: responseData.main_source_urls,
                sentiment_analysis: responseData.sentiment_analysis,
                chat_data_filename: responseData.chat_data_filename
            };

            return data;
        } catch (error: any) {
            const duration = Date.now() - startTime;
            this.logger.error(`Error in postChatSentiment after ${duration}ms: ${error.message}`, error.stack);
            throw error;
        }
    }
}

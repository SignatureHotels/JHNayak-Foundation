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

    // Old chat methods removed


    async postChatSentiment(
        payload: ChatRequestPayload
    ): Promise<any> {
        // Strip /api/v1 from the end to get the root URL
        const rootUrl = this.baseUrl.replace(/\/api\/v1\/?$/, '');
        const url = `${rootUrl}/chat/stream`;

        this.logger.log(`[ExternalAI] Requesting stream from: ${url}`);

        try {
            const response = await this.httpService.axiosRef.post(url, payload, {
                headers: {
                    ...this.getHeaders(),
                    Accept: 'text/event-stream',
                },
                responseType: 'stream',
            });
            return response.data;
        } catch (error: any) {
            this.logger.error(`Error in postChatSentiment: ${error.message}`, error.stack);

            if (error.response) {
                // Async logging of stream data
                if (error.response.data && typeof error.response.data.on === 'function') {
                    error.response.data.on('data', (chunk: Buffer) => {
                        this.logger.error(`External API Error Body (Stream Chunk): ${chunk.toString()}`);
                    });
                } else {
                    try {
                        const util = require('util');
                        this.logger.error(`External API Error Body: ${util.inspect(error.response.data, { depth: 2 })}`);
                    } catch (e) {
                        this.logger.error(`External API Error Body (inspection failed): ${e}`);
                    }
                }
                this.logger.error(`External API Status: ${error.response.status}`);
            }
            throw error;
        }
    }

    async getChatData(filename: string): Promise<any> {
        // Chat data endpoint is also at the root
        const rootUrl = this.baseUrl.replace(/\/api\/v1\/?$/, '');
        const url = `${rootUrl}/chat/data/${filename}`;

        this.logger.log(`[ExternalAI] Requesting chat data from: ${url}`);
        const startTime = Date.now();
        try {
            const { data } = await firstValueFrom(
                this.httpService.get(url, { headers: this.getHeaders() })
            );
            const duration = Date.now() - startTime;
            this.logger.log(`[ExternalAI] getChatData completed in ${duration}ms`);
            return data;
        } catch (error: any) {
            const duration = Date.now() - startTime;
            this.logger.error(`Error in getChatData after ${duration}ms: ${error.message}`, error.stack);
            throw error;
        }
    }
}

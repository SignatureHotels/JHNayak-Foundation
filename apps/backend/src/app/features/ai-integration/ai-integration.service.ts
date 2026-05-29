import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { ChatRequestPayload } from '@ef-workspace/shared-utility';
import { ResearchCopilotService } from '../research-copilot/research-copilot.service';

@Injectable()
export class AiIntegrationService {
    private readonly logger = new Logger(AiIntegrationService.name);
    private readonly baseUrl: string;
    private readonly chatbotApiKey: string;

    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
        private readonly researchCopilotService: ResearchCopilotService,
    ) {
        this.baseUrl = this.configService.get<string>('CHATROOM_ARGUS_AI_URL') || '';
        this.chatbotApiKey = this.configService.get<string>('CHATROOM_ARGUS_AI_API') || '';

        if (!this.baseUrl) {
            this.logger.warn(
                'CHATROOM_ARGUS_AI_URL is not defined. AI features will not work.'
            );
        }
    }

    private getHeaders() {
        const headers: any = {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true',
        };

        if (this.chatbotApiKey) {
            headers['Authorization'] = `Bearer ${this.chatbotApiKey}`;
        }

        return headers;
    }

    // Old chat methods removed

    private async buildAuthenticatedChatPayload(
        payload: ChatRequestPayload,
        authenticatedEmail: string
    ): Promise<ChatRequestPayload> {
        const username = authenticatedEmail.trim().toLowerCase();
        await this.researchCopilotService.assertSessionBelongsToUser(
            payload.session_id,
            username
        );

        return {
            ...payload,
            username,
        };
    }

    async postChatSentiment(
        payload: ChatRequestPayload,
        authenticatedEmail: string
    ): Promise<any> {
        const authenticatedPayload = await this.buildAuthenticatedChatPayload(
            payload,
            authenticatedEmail
        );
        // Strip any trailing slashes or /api/v1 from the base URL
        const rootUrl = this.baseUrl.replace(/\/api\/v1\/?$/, '').replace(/\/+$/, '');
        const url = `${rootUrl}/chat/stream`; // Updated to /chat/stream per docs

        this.logger.log(`[ExternalAI] Requesting stream from: ${url}`);

        try {
            const response = await this.httpService.axiosRef.post(url, authenticatedPayload, {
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

    async postChatSync(
        payload: ChatRequestPayload,
        authenticatedEmail: string
    ): Promise<any> {
        const authenticatedPayload = await this.buildAuthenticatedChatPayload(
            payload,
            authenticatedEmail
        );
        // Synchronous chat uses /chat endpoint
        const rootUrl = this.baseUrl.replace(/\/api\/v1\/?$/, '').replace(/\/+$/, '');
        const url = `${rootUrl}/chat`;

        this.logger.log(`[ExternalAI] Requesting sync chat from: ${url}`);

        try {
            const { data } = await firstValueFrom(
                this.httpService.post(url, authenticatedPayload, {
                    headers: this.getHeaders(),
                })
            );
            return data;
        } catch (error: any) {
            this.logger.error(`Error in postChatSync: ${error.message}`, error.stack);
            throw error;
        }
    }

    async getChatData(filename: string): Promise<any> {
        // Chat data endpoint is also at the root
        const rootUrl = this.baseUrl.replace(/\/api\/v1\/?$/, '').replace(/\/+$/, '');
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

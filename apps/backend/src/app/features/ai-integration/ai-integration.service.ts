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

    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
        private readonly researchCopilotService: ResearchCopilotService,
    ) {
        this.baseUrl = this.configService.get<string>('CHATROOM_ARGUS_AI_URL') || '';

        if (!this.baseUrl) {
            this.logger.warn(
                'CHATROOM_ARGUS_AI_URL is not defined. AI features will not work.'
            );
        }
    }

    private getHeaders(userBearerToken: string) {
        const headers: any = {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': '1',
            Authorization: `Bearer ${userBearerToken}`,
        };

        return headers;
    }

    // Old chat methods removed

    private getConfiguredChatUrl(): string {
        return this.baseUrl
            .trim()
            .replace(/\/+$/, '')
            .replace(/\/api\/v1$/, '');
    }

    private buildChatStreamUrl(): string {
        const configuredUrl = this.getConfiguredChatUrl();
        if (/\/chat\/stream$/i.test(configuredUrl)) {
            return configuredUrl;
        }
        if (/\/chat$/i.test(configuredUrl)) {
            return `${configuredUrl}/stream`;
        }
        return `${configuredUrl}/chat/stream`;
    }

    private buildChatSyncUrl(): string {
        const configuredUrl = this.getConfiguredChatUrl();
        if (/\/chat\/stream$/i.test(configuredUrl)) {
            return configuredUrl.replace(/\/stream$/i, '');
        }
        if (/\/chat$/i.test(configuredUrl)) {
            return configuredUrl;
        }
        return `${configuredUrl}/chat`;
    }

    private buildChatDataUrl(filename: string): string {
        const configuredUrl = this.getConfiguredChatUrl();
        if (/\/chat\/stream$/i.test(configuredUrl)) {
            return configuredUrl.replace(/\/stream$/i, `/data/${filename}`);
        }
        if (/\/chat$/i.test(configuredUrl)) {
            return `${configuredUrl}/data/${filename}`;
        }
        return `${configuredUrl}/chat/data/${filename}`;
    }

    private async buildAuthenticatedChatPayload(
        payload: ChatRequestPayload,
        authenticatedEmail: string
    ): Promise<ChatRequestPayload> {
        const username = authenticatedEmail.trim().toLowerCase();
        await this.researchCopilotService.assertSessionBelongsToUser(
            payload.session_id,
            username
        );

        const externalPayload = { ...payload };
        delete externalPayload.username;

        return {
            ...externalPayload,
        };
    }

    async postChatSentiment(
        payload: ChatRequestPayload,
        authenticatedEmail: string,
        userBearerToken: string
    ): Promise<any> {
        const authenticatedPayload = await this.buildAuthenticatedChatPayload(
            payload,
            authenticatedEmail
        );
        const url = this.buildChatStreamUrl();

        this.logger.log(`[ExternalAI] Requesting stream from: ${url}`);

        try {
            const response = await this.httpService.axiosRef.post(url, authenticatedPayload, {
                headers: {
                    ...this.getHeaders(userBearerToken),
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
        authenticatedEmail: string,
        userBearerToken: string
    ): Promise<any> {
        const authenticatedPayload = await this.buildAuthenticatedChatPayload(
            payload,
            authenticatedEmail
        );
        const url = this.buildChatSyncUrl();

        this.logger.log(`[ExternalAI] Requesting sync chat from: ${url}`);

        try {
            const { data } = await firstValueFrom(
                this.httpService.post(url, authenticatedPayload, {
                    headers: this.getHeaders(userBearerToken),
                })
            );
            return data;
        } catch (error: any) {
            this.logger.error(`Error in postChatSync: ${error.message}`, error.stack);
            throw error;
        }
    }

    async getChatData(filename: string, userBearerToken: string): Promise<any> {
        const url = this.buildChatDataUrl(filename);

        this.logger.log(`[ExternalAI] Requesting chat data from: ${url}`);
        const startTime = Date.now();
        try {
            const { data } = await firstValueFrom(
                this.httpService.get(url, { headers: this.getHeaders(userBearerToken) })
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

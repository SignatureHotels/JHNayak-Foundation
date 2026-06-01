import { ForbiddenException } from '@nestjs/common';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';

import { AiIntegrationService } from '../ai-integration/ai-integration.service';
import { ResearchCopilotService } from './research-copilot.service';

describe('ResearchCopilotService chat history access control', () => {
    it('allows access when the session belongs to the authenticated user', async () => {
        const queryEngine = {
            executeSql: vi
                .fn()
                .mockResolvedValueOnce({ rows: [{ user_id: 'User@Example.com' }] })
                .mockResolvedValueOnce({ rows: [] }),
        };
        const service = new ResearchCopilotService(queryEngine as never);

        await expect(
            service.assertSessionBelongsToUser('session-1', 'user@example.com')
        ).resolves.toBeUndefined();
    });

    it('rejects access when the session belongs to another user', async () => {
        const queryEngine = {
            executeSql: vi
                .fn()
                .mockResolvedValueOnce({ rows: [{ user_id: 'admin@example.com' }] })
                .mockResolvedValueOnce({ rows: [] }),
        };
        const service = new ResearchCopilotService(queryEngine as never);

        await expect(
            service.assertSessionBelongsToUser('session-1', 'user@example.com')
        ).rejects.toThrow(ForbiddenException);
    });
});

describe('AiIntegrationService chat payload access control', () => {
    it('removes client-supplied username and forwards the logged-in user token to the AI service', async () => {
        const httpService = {
            post: vi.fn().mockReturnValue(of({ data: { ok: true } })),
            axiosRef: { post: vi.fn() },
        };
        const configService = {
            get: vi.fn((key: string) => {
                if (key === 'CHATROOM_ARGUS_AI_URL') return 'https://ai.example.com';
                return undefined;
            }),
        };
        const researchCopilotService = {
            assertSessionBelongsToUser: vi.fn().mockResolvedValue(undefined),
        };
        const service = new AiIntegrationService(
            httpService as never,
            configService as never,
            researchCopilotService as never
        );

        await service.postChatSync(
            {
                question: 'hi',
                username: 'admin@example.com',
                session_id: 'session-1',
            },
            'user@example.com',
            'logged-in-user-token'
        );

        expect(
            researchCopilotService.assertSessionBelongsToUser
        ).toHaveBeenCalledWith('session-1', 'user@example.com');
        expect(httpService.post).toHaveBeenCalledWith(
            'https://ai.example.com/chat',
            expect.not.objectContaining({ username: expect.any(String) }),
            expect.objectContaining({
                headers: expect.objectContaining({
                    Authorization: 'Bearer logged-in-user-token',
                }),
            })
        );
        expect(httpService.post).toHaveBeenCalledWith(
            expect.any(String),
            expect.anything(),
            expect.objectContaining({
                headers: expect.not.objectContaining({
                    'X-Authenticated-User': expect.any(String),
                }),
            })
        );
    });

    it('uses a configured full chat stream URL without appending the path twice', async () => {
        const streamResponse = { on: vi.fn() };
        const httpService = {
            post: vi.fn(),
            axiosRef: { post: vi.fn().mockResolvedValue({ data: streamResponse }) },
        };
        const configService = {
            get: vi.fn((key: string) => {
                if (key === 'CHATROOM_ARGUS_AI_URL') {
                    return 'https://ai.example.com/chat/stream';
                }
                return undefined;
            }),
        };
        const researchCopilotService = {
            assertSessionBelongsToUser: vi.fn().mockResolvedValue(undefined),
        };
        const service = new AiIntegrationService(
            httpService as never,
            configService as never,
            researchCopilotService as never
        );

        await expect(
            service.postChatSentiment(
                {
                    question: 'hi',
                    session_id: 'session-1',
                },
                'user@example.com',
                'logged-in-user-token'
            )
        ).resolves.toBe(streamResponse);

        expect(httpService.axiosRef.post).toHaveBeenCalledWith(
            'https://ai.example.com/chat/stream',
            expect.not.objectContaining({ username: expect.any(String) }),
            expect.objectContaining({
                headers: expect.objectContaining({
                    Accept: 'text/event-stream',
                    'ngrok-skip-browser-warning': '1',
                    Authorization: 'Bearer logged-in-user-token',
                }),
                responseType: 'stream',
            })
        );
    });

    it('derives the sync chat URL from a configured full chat stream URL', async () => {
        const httpService = {
            post: vi.fn().mockReturnValue(of({ data: { ok: true } })),
            axiosRef: { post: vi.fn() },
        };
        const configService = {
            get: vi.fn((key: string) => {
                if (key === 'CHATROOM_ARGUS_AI_URL') {
                    return 'https://ai.example.com/chat/stream';
                }
                return undefined;
            }),
        };
        const researchCopilotService = {
            assertSessionBelongsToUser: vi.fn().mockResolvedValue(undefined),
        };
        const service = new AiIntegrationService(
            httpService as never,
            configService as never,
            researchCopilotService as never
        );

        await service.postChatSync(
            {
                question: 'hi',
                session_id: 'session-1',
            },
            'user@example.com',
            'logged-in-user-token'
        );

        expect(httpService.post).toHaveBeenCalledWith(
            'https://ai.example.com/chat',
            expect.not.objectContaining({ username: expect.any(String) }),
            expect.objectContaining({
                headers: expect.objectContaining({
                    Authorization: 'Bearer logged-in-user-token',
                }),
            })
        );
    });
});

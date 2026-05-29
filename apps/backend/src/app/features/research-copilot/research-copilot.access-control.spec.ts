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
    it('overwrites client-supplied username before forwarding to the AI service', async () => {
        const httpService = {
            post: vi.fn().mockReturnValue(of({ data: { ok: true } })),
            axiosRef: { post: vi.fn() },
        };
        const configService = {
            get: vi.fn((key: string) => {
                if (key === 'CHATROOM_ARGUS_AI_URL') return 'https://ai.example.com';
                if (key === 'CHATROOM_ARGUS_AI_API') return 'secret';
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
            'user@example.com'
        );

        expect(
            researchCopilotService.assertSessionBelongsToUser
        ).toHaveBeenCalledWith('session-1', 'user@example.com');
        expect(httpService.post).toHaveBeenCalledWith(
            'https://ai.example.com/chat',
            expect.objectContaining({ username: 'user@example.com' }),
            expect.any(Object)
        );
    });
});

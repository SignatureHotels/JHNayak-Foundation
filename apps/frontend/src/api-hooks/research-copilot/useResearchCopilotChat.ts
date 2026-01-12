import { useState } from 'react';
import { useProfile } from '../auth/useAuth';
import { useMutation } from '@tanstack/react-query';
import apiClient from '../../utils/api-client';
import {
    postGlobalChat,
    postStockChat,
} from '../../api/research-copilot/research-copilot';
import { searchStockComments } from '../../api/chatroom-listening/chatroom-listening';
import { ChatMessage } from '@ef-workspace/shared-utility';
import { v4 as uuidv4 } from 'uuid';

export type ChatMode = 'global' | 'stock';

export const useResearchCopilotChat = (
    mode: ChatMode,
    stockId?: number
) => {
    const { data: user } = useProfile();
    const [messages, setMessages] = useState<ChatMessage[]>([]);

    const { mutate: sendMessage, isPending: isLoading } = useMutation({
        mutationFn: async (question: string) => {
            // Add user message to state immediately for optimistic UI
            const userMsg: ChatMessage = {
                id: uuidv4(),
                role: 'user',
                content: question,
                timestamp: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, userMsg]);

            // Determine which API to call
            let chatPromise;
            if (mode === 'stock') {
                if (!stockId) throw new Error('Stock ID is required for stock chat mode');
                chatPromise = postStockChat(apiClient, stockId, {
                    question,
                    stock_id: stockId,
                    username: user?.email,
                });
            } else {
                chatPromise = postGlobalChat(apiClient, {
                    question,
                    username: user?.email,
                });
            }

            // Fetch comments in parallel if in stock mode
            let commentsPromise: Promise<any> = Promise.resolve(null);
            if (mode === 'stock' && stockId) {
                commentsPromise = searchStockComments(apiClient, stockId, question, 20).catch((err: any) => {
                    console.error('Parallel comment fetch failed', err);
                    return null;
                });
            }

            const [chatData, commentsData] = await Promise.all([chatPromise, commentsPromise]);

            return {
                ...chatData,
                relatedComments: commentsData?.results,
                csvDownloadLink: commentsData?.csv_download_url,
            };
        },
        onSuccess: (data: any) => {
            // Add assistant response
            const assistantMsg: ChatMessage = {
                id: uuidv4(),
                role: 'assistant',
                content: data.answer,
                timestamp: new Date().toISOString(),
                sources: data.sources,
                relatedComments: data.relatedComments,
                csvDownloadLink: data.csvDownloadLink,
            };
            setMessages((prev) => [...prev, assistantMsg]);
        },
        onError: (error) => {
            console.error('Chat API Error:', error);
            // Optional: Add error message to chat
            const errorMsg: ChatMessage = {
                id: uuidv4(),
                role: 'assistant',
                content: 'Sorry, I encountered an error processing your request.',
                timestamp: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, errorMsg]);
        },
    });

    return {
        messages,
        sendMessage,
        isLoading,
    };
};

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import apiClient from '../../utils/api-client';
import {
    postGlobalChat,
    postStockChat,
} from '../../api/research-copilot/research-copilot';
import { ChatMessage } from '@ef-workspace/shared-utility';
import { v4 as uuidv4 } from 'uuid';

export type ChatMode = 'global' | 'stock';

export const useResearchCopilotChat = (
    mode: ChatMode,
    stockId?: number
) => {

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
            if (mode === 'stock') {
                if (!stockId) throw new Error('Stock ID is required for stock chat mode');
                return postStockChat(apiClient, stockId, {
                    question,
                    stock_id: stockId,
                    user_mode: 'business', // Default to business for now
                });
            } else {
                return postGlobalChat(apiClient, {
                    question,
                    user_mode: 'business',
                });
            }
        },
        onSuccess: (data) => {
            // Add assistant response
            const assistantMsg: ChatMessage = {
                id: uuidv4(),
                role: 'assistant',
                content: data.answer,
                timestamp: new Date().toISOString(),
                sources: data.sources,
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

import { useState, useEffect } from 'react';
import { useProfile } from '../auth/useAuth';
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
    stockId?: number,
    refetchHistory?: () => void
) => {
    const { data: user } = useProfile();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [sessionId, setSessionId] = useState<string | undefined>(undefined);

    // Method to start new chat
    const startNewChat = () => {
        setMessages([]);
        setSessionId(undefined);
    };

    // Reset chat when stock or mode changes to ensure fresh context
    useEffect(() => {
        startNewChat();
    }, [stockId, mode]);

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
            let chatResponse;
            if (mode === 'stock') {
                if (!stockId) throw new Error('Stock ID is required for stock chat mode');
                chatResponse = await postStockChat(apiClient, stockId, {
                    question,
                    stock_id: stockId,
                    username: user?.email || undefined,
                    session_id: sessionId, // Include session ID if exists
                    chat_time: new Date().toISOString(),
                });
            } else {
                chatResponse = await postGlobalChat(apiClient, {
                    question,
                    username: user?.email || undefined,
                    session_id: sessionId, // Include session ID if exists
                    chat_time: new Date().toISOString(),
                });
            }

            return chatResponse;
        },
        onSuccess: (data: any) => {
            // If backend returns a session ID, store it
            if (data.session_id && !sessionId) {
                setSessionId(data.session_id);
            }

            // Add assistant response
            const assistantMsg: ChatMessage = {
                id: uuidv4(),
                role: 'assistant',
                content: data.answer,
                timestamp: new Date().toISOString(),
                sources: data.source_urls || data.sources,
                main_source_urls: data.main_source_urls,
                causality_analysis: data.causality_analysis,
                chat_data_filename: data.chat_data_filename,
            };
            setMessages((prev) => [...prev, assistantMsg]);

            // Refetch history to update sidebar
            if (refetchHistory) {
                refetchHistory();
            }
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

    // Method to load conversation from history
    const loadConversation = (loadedMessages: ChatMessage[], newSessionId: string) => {
        setMessages(loadedMessages);
        setSessionId(newSessionId);
    };

    return {
        messages,
        sendMessage,
        isLoading,
        sessionId,
        loadConversation,
        startNewChat,
        setMessages, // Expose for direct updates if needed
    };
};


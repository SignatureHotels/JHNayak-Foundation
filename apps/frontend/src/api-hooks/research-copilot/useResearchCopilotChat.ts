import { useState, useEffect } from 'react';
import { useProfile } from '../auth/useAuth';
import { useMutation } from '@tanstack/react-query';
import apiClient from '../../utils/api-client';
import { streamResearchChat } from '../../api/research-copilot/research-copilot';
import { ChatMessage } from '@ef-workspace/shared-utility';
import { v4 as uuidv4 } from 'uuid';

export type ChatMode = 'global' | 'stock';

export type ExtendedChatMessage = ChatMessage & {
    loadingStatusText?: string;
    isCustomLoading?: boolean;
};

export const useResearchCopilotChat = (
    mode: ChatMode,
    stockId?: number,
    refetchHistory?: () => void
) => {
    const { data: user } = useProfile();
    const [messages, setMessages] = useState<ExtendedChatMessage[]>([]);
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
            const userMsg: ExtendedChatMessage = {
                id: uuidv4(),
                role: 'user',
                content: question,
                timestamp: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, userMsg]);

            // Create placeholder assistant message
            const assistantId = uuidv4();
            const assistantMsg: ExtendedChatMessage = {
                id: assistantId,
                role: 'assistant',
                content: '', // Start empty
                loadingStatusText: 'Starting...',
                isCustomLoading: true,
                timestamp: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, assistantMsg]);

            let finalData: any = {};

            // Get base URL from apiClient or env
            const baseURL = apiClient.defaults.baseURL || '/api/v1';
            const token = localStorage.getItem('token');

            // Ensure session ID exists (or generate one for the first request)
            const activeSessionId = sessionId || uuidv4();
            if (!sessionId) {
                setSessionId(activeSessionId); // Update state
            }

            await streamResearchChat(
                baseURL,
                {
                    question,
                    username: user?.email || undefined,
                    session_id: activeSessionId,
                    chat_time: new Date().toISOString(),
                    // Explicitly handle modes to ensure correct history storage
                    chatbot_mode: mode,
                    ...(mode === 'stock' ? { stock_id: stockId } : {})
                },
                (event: any) => { // Using 'event' instead of 'chunk' to match backend semantics

                    // 1. Handle Status Updates (step_complete, etc.)
                    const statusText =
                        event.answer || // Sometimes partial answer is key status
                        event.data?.answer ||
                        event.payload?.answer ||
                        event.message || // Often used for status like "Searching..."
                        event.data?.message ||
                        event.payload?.message ||
                        (event.event_type === 'step_complete' ? event.step : undefined);

                    if (statusText && event.event_type !== 'final' && event.data_type !== 'answer_creation_complete') {
                        setMessages((prev) =>
                            prev.map((msg) => {
                                if (msg.id === assistantId) {
                                    return {
                                        ...msg,
                                        loadingStatusText: typeof statusText === 'string' ? statusText : 'Processing...',
                                        isCustomLoading: true
                                    };
                                }
                                return msg;
                            })
                        );
                    }

                    // 2. Handle Final Answer / Completion
                    if (
                        event.data_type === 'answer_creation_complete' ||
                        event.event === 'final' ||
                        event.event_type === 'final' ||
                        event.type === 'final'
                    ) {
                        const finalPayload = event.data || event.payload || event;
                        const finalAnswer = finalPayload.final_answer || finalPayload.answer || '';

                        setMessages((prev) =>
                            prev.map((msg) => {
                                if (msg.id === assistantId) {
                                    const updatedMsg: ExtendedChatMessage = {
                                        ...msg,
                                        content: finalAnswer,
                                        loadingStatusText: undefined, // Clear loading status
                                        isCustomLoading: false,
                                    };

                                    // Capture metadata
                                    if (finalPayload.sources) updatedMsg.sources = finalPayload.sources;
                                    if (finalPayload.source_urls) updatedMsg.sources = finalPayload.source_urls;
                                    if (finalPayload.main_source_urls) updatedMsg.main_source_urls = finalPayload.main_source_urls;
                                    if (finalPayload.causality_analysis) updatedMsg.causality_analysis = finalPayload.causality_analysis;
                                    if (finalPayload.chat_data_filename || finalPayload.final_answer_file) {
                                        const rawPath = finalPayload.chat_data_filename || finalPayload.final_answer_file;
                                        // Ensure we only save the basename, stripping any directory path
                                        updatedMsg.chat_data_filename = rawPath.split('/').pop() || rawPath;
                                    }

                                    // Update finalData for onSuccess
                                    finalData = { ...finalData, ...finalPayload, answer: finalAnswer };

                                    return updatedMsg;
                                }
                                return msg;
                            })
                        );
                    }

                    // 3. Fallback: If we get just an answer chunk (token streaming) without event structure
                    // This covers the case where the stream might just be tokens
                    if (event.answer && !event.event_type && !event.data_type) {
                        setMessages((prev) =>
                            prev.map((msg) => {
                                if (msg.id === assistantId) {
                                    return {
                                        ...msg,
                                        content: msg.content + event.answer,
                                        // If we are getting content, we might want to clear custom loading or keep it until done
                                        // For now, let's assume if we get content, we show it, but maybe keep spinner if no final signal?
                                        // Actually, if we get text, usually we show text.
                                        isCustomLoading: false,
                                        loadingStatusText: undefined
                                    };
                                }
                                return msg;
                            })
                        );
                    }

                    // Capture session ID if present in any chunk
                    if (event.session_id) finalData.session_id = event.session_id;
                },
                token
            );

            return finalData; // Return accumulated data for onSuccess
        },
        onSuccess: (data: any) => {
            // Force clear loading state for any remaining loading messages
            setMessages((prev) => prev.map(m => {
                if (m.isCustomLoading && m.role === 'assistant') {
                    return {
                        ...m,
                        isCustomLoading: false,
                        loadingStatusText: undefined
                    };
                }
                return m;
            }));

            // If backend returns a session ID (accumulated from stream), store it
            if (data.session_id && !sessionId) {
                setSessionId(data.session_id);
            }
            // Refetch history to update sidebar with a slight delay for DB persistence
            if (refetchHistory) {
                setTimeout(() => {
                    refetchHistory();
                }, 1500);
            }
        },
        onError: (error) => {
            console.error('Chat API Error:', error);
            setMessages((prev) => prev.map(m => {
                // Find the loading message and convert to error
                if (m.isCustomLoading && m.role === 'assistant') {
                    return {
                        ...m,
                        content: 'Sorry, I encountered an error processing your request.',
                        isCustomLoading: false,
                        loadingStatusText: undefined
                    };
                }
                return m;
            }));
        },
    });

    // Method to load conversation from history
    const loadConversation = (loadedMessages: ChatMessage[], newSessionId: string) => {
        // Cast loaded messages to ExtendedChatMessage
        setMessages(loadedMessages as ExtendedChatMessage[]);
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


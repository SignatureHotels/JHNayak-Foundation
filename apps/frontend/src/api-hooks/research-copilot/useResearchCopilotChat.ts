import { useState, useEffect, useCallback } from 'react';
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
    relatedComments?: any[];
    csvDownloadLink?: string;
    steps?: string[];
};

const HISTORY_REFETCH_RETRY_DELAYS_MS = [1000, 2500, 5000, 9000];

// Helper to detect if a chunk is a 'thinking step' vs actual content
const isProbablyAStep = (token: string) => {
    if (!token) return false;
    const stepIcons = ['🚀', '✅', '🔍', '📝', '📊', '📉', '📈', '📋', '📂', '📡', '🎯', '🌐', '🔧', '💾', '🗓️', '🛠️', '⚙️', '🔗'];
    const stepKeywords = [
        'Analyzing', 'Understanding', 'Searching', 'Found', 'Starting', 'Question scope',
        'Determining the best way', 'Identifying relevant information', 'Retrieved', 'Executing database queries'
    ];

    const trimmed = token.trim();
    return stepIcons.some(icon => trimmed.startsWith(icon)) ||
        stepKeywords.some(kw => trimmed.includes(kw));
};

// Helper to strip thinking steps from the final answer if they leak in
const cleanFinalAnswer = (text: string) => {
    if (!text) return '';
    // Regex to match lines starting with step emojis or common step phrases
    const stepRegex = /^[🎯🌐🔧💾🗓️🛠️⚙️🔗🚀✅🔍📝📊📉📈📋📂📡].*?(\n|$)/gm;
    const keywordRegex = /^(Analyzing|Understanding|Searching|Found|Starting|Question scope|Determining the best way|Identifying relevant information|Retrieved|Executing database queries).*?(\n|$)/gm;

    return text.replace(stepRegex, '').replace(keywordRegex, '').trim();
};

// Merge streamed content safely when backend may send cumulative chunks.
const mergeStreamingContent = (existingContent: string, incomingChunk: string) => {
    const existing = existingContent || '';
    const incoming = incomingChunk || '';

    if (!incoming) return existing;
    if (!existing) return incoming;

    // Duplicate/no-op chunk
    if (incoming === existing) return existing;

    // Cumulative stream mode: backend sends "full text so far"
    if (incoming.startsWith(existing)) return incoming;

    // Out-of-order shorter cumulative chunk; keep richer content
    if (existing.startsWith(incoming)) return existing;

    // Delta stream mode with overlap between suffix(existing) and prefix(incoming)
    const maxOverlap = Math.min(existing.length, incoming.length);
    for (let overlap = maxOverlap; overlap > 0; overlap -= 1) {
        if (existing.endsWith(incoming.slice(0, overlap))) {
            return existing + incoming.slice(overlap);
        }
    }

    // Fallback to append for non-overlapping chunks
    return existing + incoming;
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
                steps: []
            };
            setMessages((prev) => [...prev, assistantMsg]);

            let finalData: any = {};
            let streamedSessionId: string | undefined;

            // Get base URL from apiClient or env
            const baseURL = apiClient.defaults.baseURL || '/api/v1';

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
                    const eventSessionId =
                        event?.session_id ||
                        event?.data?.session_id ||
                        event?.payload?.session_id;
                    if (eventSessionId) {
                        streamedSessionId = String(eventSessionId);
                        finalData.session_id = String(eventSessionId);
                    }

                    // 1. Handle Status Updates (step_complete, etc.)
                    const statusText =
                        event.message || // Often used for status like "Searching..."
                        event.data?.message ||
                        event.payload?.message ||
                        (event.event_type === 'step_complete' ? event.step : undefined) ||
                        event.answer; // Sometimes steps come as 'answer' field

                    const isStepChunk =
                        event.event_type === 'step_complete' ||
                        event.data_type === 'intermediate_data' ||
                        event.event_type === 'start' ||
                        isProbablyAStep(statusText);

                    if (statusText && event.event_type !== 'final' && event.data_type !== 'answer_creation_complete') {
                        setMessages((prev) =>
                            prev.map((msg) => {
                                if (msg.id === assistantId) {
                                    const updatedMsg = {
                                        ...msg,
                                        loadingStatusText: typeof statusText === 'string' ? statusText : msg.loadingStatusText,
                                        isCustomLoading: true
                                    };

                                    // If it's a step, add to internal steps list
                                    if (isStepChunk && typeof statusText === 'string') {
                                        const currentSteps = msg.steps || [];
                                        if (!currentSteps.includes(statusText)) {
                                            updatedMsg.steps = [...currentSteps, statusText];
                                        }
                                    }

                                    return updatedMsg;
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
                        const finalSessionId = finalPayload?.session_id || streamedSessionId;
                        const finalAnswer = finalPayload.final_answer || finalPayload.answer;

                        setMessages((prev) =>
                            prev.map((msg) => {
                                if (msg.id === assistantId) {
                                    const updatedMsg: ExtendedChatMessage = {
                                        ...msg,
                                        content: cleanFinalAnswer(finalAnswer || msg.content || 'I could not generate an answer.'),
                                        loadingStatusText: undefined, // Clear loading status
                                        isCustomLoading: false,
                                    };

                                    // Capture metadata
                                    if (finalPayload.sources) updatedMsg.sources = finalPayload.sources;
                                    if (finalPayload.source_urls) updatedMsg.sources = finalPayload.source_urls;
                                    if (finalPayload.main_source_urls) updatedMsg.main_source_urls = finalPayload.main_source_urls;
                                    if (finalPayload.causality_analysis) updatedMsg.causality_analysis = finalPayload.causality_analysis;
                                    if (finalPayload.relevant_messages) updatedMsg.relatedComments = finalPayload.relevant_messages;
                                    if (finalPayload.csv_download_url) updatedMsg.csvDownloadLink = finalPayload.csv_download_url;

                                    if (finalPayload.chat_data_filename || finalPayload.final_answer_file) {
                                        const rawPath = finalPayload.chat_data_filename || finalPayload.final_answer_file;
                                        // Ensure we only save the basename, stripping any directory path
                                        updatedMsg.chat_data_filename = rawPath.split('/').pop() || rawPath;
                                    }

                                    // Update finalData for onSuccess
                                    finalData = { ...finalData, ...finalPayload, answer: finalAnswer };
                                    if (finalSessionId) {
                                        finalData.session_id = String(finalSessionId);
                                    }

                                    return updatedMsg;
                                }
                                return msg;
                            })
                        );
                    }

                    // 3. Main Content Appender:
                    // Only append to content if it's NOT a step and NOT a final event
                    if (event.answer && !isStepChunk && event.event_type !== 'final' && event.data_type !== 'answer_creation_complete') {
                        const chunkContent = event.answer;
                        const cleanedChunk = cleanFinalAnswer(chunkContent);

                        // If the chunk contained a step that was stripped, handle the leftover
                        if (!cleanedChunk && chunkContent.trim()) {
                            // If it was purely a step, add it to steps
                            setMessages((prev) => prev.map(msg => {
                                if (msg.id === assistantId) {
                                    const currentSteps = msg.steps || [];
                                    if (!currentSteps.includes(chunkContent.trim())) {
                                        return { ...msg, steps: [...currentSteps, chunkContent.trim()] };
                                    }
                                }
                                return msg;
                            }));
                            return;
                        }

                        setMessages((prev) =>
                            prev.map((msg) => {
                                if (msg.id === assistantId) {
                                    return {
                                        ...msg,
                                        content: mergeStreamingContent(String(msg.content || ''), cleanedChunk),
                                        // As soon as we get REAL content, stop blocking the main view
                                        isCustomLoading: false,
                                        loadingStatusText: undefined
                                    };
                                }
                                return msg;
                            })
                        );
                    }

                    // session_id capture handled above (top-level, data, payload)
                }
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

            // Sync session ID
            if (data.session_id && data.session_id !== sessionId) {
                setSessionId(data.session_id);
            }

            // Trigger history refetch after stream completion
            if (refetchHistory) {
                refetchHistory(); // First one immediate
                HISTORY_REFETCH_RETRY_DELAYS_MS.forEach((delayMs) => {
                    setTimeout(() => {
                        refetchHistory(); // Retry for delayed heading/metadata persistence
                    }, delayMs);
                });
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

    // Method to refresh the current session's messages (specifically for metadata polling)
    const refreshSession = useCallback(async () => {
        if (!sessionId) {
            console.log('[useResearchCopilotChat] refreshSession skipped: no sessionId');
            return;
        }

        try {
            const activeUsername = user?.email;
            if (!activeUsername) return;

            console.log(`[useResearchCopilotChat] Refreshing session: ${sessionId} (mode: ${mode})`);
            let history: any[] = [];
            if (mode === 'stock' && stockId) {
                const response = await apiClient.get(`/research-copilot/history/${stockId}?username=${activeUsername}&sessionId=${sessionId}`);
                history = response.data;
            } else {
                const response = await apiClient.get(`/research-copilot/history/portfolio/global?username=${activeUsername}&sessionId=${sessionId}`);
                history = response.data;
            }

            if (!history || history.length === 0) {
                console.log('[useResearchCopilotChat] refreshSession: No history found for session');
                return;
            }

            console.log('[useResearchCopilotChat] refreshSession history received:', history.length, 'records');

            // Since refreshSession is called by polling, we want to update the metadata of existing messages.
            setMessages(prev => {
                return prev.map(msg => {
                    // Look through ALL history entries for this session to find this message's metadata
                    const matchingHistoryItems = history.filter(h => h.session_id === sessionId);

                    for (const historyItem of matchingHistoryItems) {
                        let conv = historyItem.conversation;
                        if (typeof conv === 'string') {
                            try { conv = JSON.parse(conv); } catch (e) { continue; }
                        }

                        if (Array.isArray(conv)) {
                            const match = conv.find((c: any) => {
                                const answerText = String(c.answer?.text || c.answer || c.response?.text || c.response || c.content || '').trim();
                                const msgContent = String(msg.content || '').trim();
                                return answerText === msgContent || (answerText && msgContent && (answerText.includes(msgContent) || msgContent.includes(answerText)));
                            });

                            if (match) {
                                const metadata = match.metadata || historyItem.metadata || {};
                                const relevantMessages = metadata.relevant_messages || match.relevant_messages;

                                if (relevantMessages && relevantMessages.length > 0) {
                                    console.log('[useResearchCopilotChat] Found metadata for:', msg.content.substring(0, 30));
                                    return {
                                        ...msg,
                                        relatedComments: relevantMessages,
                                        csvDownloadLink: metadata.csv_download_url || match.csv_download_url || msg.csvDownloadLink,
                                        chat_data_filename: metadata.chat_data_filename || match.chat_data_filename || msg.chat_data_filename
                                    };
                                }
                            }
                        }
                    }
                    return msg;
                });
            });

        } catch (e) {
            console.error('[useResearchCopilotChat] Failed to refresh session:', e);
        }
    }, [sessionId, user, mode, stockId]);

    return {
        messages,
        sendMessage,
        isLoading,
        sessionId,
        loadConversation,
        startNewChat,
        refreshSession,
        setMessages, // Expose for direct updates if needed
    };
};

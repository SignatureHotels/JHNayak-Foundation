import { useState, useMemo, useEffect } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { useSearchParams } from 'react-router';
import { v4 as uuidv4 } from 'uuid';
import AIChartBotHeader from './AIChatBotHeader';
import { useAIChartBotStyles } from './AIChatBot.styles';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import { streamChatSentiment } from '../../../../api/chatroom-listening/chatroom-listening';
import { ChatMessage } from '../../mock-data/ai-chatbot';
import AIChatBotContent from './AIChatBotContent';
import AIChatBotModal from './AIChatBotModal';
import AIChatBotHistorySidebar from './AIChatBotHistorySidebar';
import { ChatroomAiChatInteractions } from '@ef-workspace/shared-utility';
import { getSafeDate } from '../../../../utils';
import { useChatroomAiChatInteractions } from '../../../../api-hooks/chatroom-listening/useChatroomAiChatInteractions';

interface AIChatBotProps {
  stockId: number;
}

const SESSION_PAGE_SIZE = 20;
const HISTORY_REFETCH_RETRY_DELAYS_MS = [1000, 2500, 5000, 9000];

const extractCausalityFromText = (text: string) => {
  // Regex to match "Need Analysis: True" anywhere in the text, handling markdown/whitespace/newlines
  // This captures the split point.
  const regex = /[\r\n]*(\*\*|\s)*Need Analysis:\s*True(\*\*|\s)*[-–]?\s*/i;
  const match = text.match(regex);

  if (match && match.index !== undefined) {
    const cleanText = text.substring(0, match.index).trim();
    const causality = text.substring(match.index + match[0].length).trim();
    return {
      cleanText,
      causality
    };
  }
  return { cleanText: text, causality: null };
};

// Merge streamed text safely when backend may emit cumulative/repeated chunks.
const mergeStreamingContent = (existingContent: string, incomingChunk: string) => {
  const existing = existingContent || '';
  const incoming = incomingChunk || '';

  if (!incoming) return existing;
  if (!existing) return incoming;
  if (incoming === existing) return existing;
  if (incoming.startsWith(existing)) return incoming;
  if (existing.startsWith(incoming)) return existing;

  const maxOverlap = Math.min(existing.length, incoming.length);
  for (let overlap = maxOverlap; overlap > 0; overlap -= 1) {
    if (existing.endsWith(incoming.slice(0, overlap))) {
      return existing + incoming.slice(overlap);
    }
  }

  return existing + incoming;
};

const AIChartBot = ({ stockId }: AIChatBotProps) => {
  const styles = useAIChartBotStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Reset chat state whenever stockId changes to ensure context freshness
  useEffect(() => {
    handleNewChat();
  }, [stockId]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSwitchingSession, setIsSwitchingSession] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>(undefined);
  const [pageLimit, setPageLimit] = useState(SESSION_PAGE_SIZE);


  const { data: user } = useProfile();

  // Sidebar Query (Fetch latest 500 to ensure we have a good history list)
  const { data: chatHistory, refetch: refetchHistory } = useChatroomAiChatInteractions(
    stockId,
    500,
    0,
    undefined,
    user?.email || undefined,
    'chatroom'
  );

  // Active Session Query (Paginated)
  const { data: sessionData, refetch: refetchSession, isFetching: isFetchingSession } = useChatroomAiChatInteractions(
    stockId,
    pageLimit,
    0, // Always fetch from offset 0 (latest) down to limit
    activeSessionId,
    user?.email || undefined,
    'chatroom'
  );

  const isActiveSessionPersisted = useMemo(() => {
    if (!activeSessionId) return false;
    const historyData = chatHistory?.data || [];
    return historyData.some((item) => item.session_id === activeSessionId);
  }, [chatHistory, activeSessionId]);

  // Keep refetching history briefly until the active session is persisted and appears in sidebar.
  useEffect(() => {
    if (!activeSessionId || isLoading || isActiveSessionPersisted) return;

    let attempts = 0;
    const maxAttempts = 8;
    const interval = setInterval(() => {
      attempts += 1;
      refetchHistory?.();
      if (attempts >= maxAttempts) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [activeSessionId, isLoading, isActiveSessionPersisted, refetchHistory]);

  // Helper to parse history items into messages
  const parseHistoryItems = (items: ChatroomAiChatInteractions[]) => {
    // Robust extraction of chat_data_filename helper (Deep Recursive)
    const findChatDataFilename = (obj: any): string | undefined => {
      if (!obj || typeof obj !== 'object') return undefined;

      // 1. Direct check
      if (obj.chat_data_filename && typeof obj.chat_data_filename === 'string') {
        return obj.chat_data_filename;
      }

      // 2. Deep search through all keys (including arrays)
      if (Array.isArray(obj)) {
        for (const item of obj) {
          const found = findChatDataFilename(item);
          if (found) return found;
        }
      } else {
        for (const key in obj) {
          if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const val = obj[key];
            if (val && typeof val === 'object') {
              const found = findChatDataFilename(val);
              if (found) return found;
            }
          }
        }
      }
      return undefined;
    };
    // Convert session history items to chronological chat messages (Oldest First)
    // We reverse items first (which is DESC) to be ASC
    const sortedHistory = [...items].reverse();

    return sortedHistory.flatMap((item: ChatroomAiChatInteractions) => {
      // Ensure the timestamp is correctly interpreted as UTC if it lacks timezone info
      const date = getSafeDate(item.message_time);
      const timestamp = date.toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', hour12: true
      });

      // Handle User Message (Explicit row)
      if (item.sender_type === 'user') {
        return [{
          id: `hist-user-${item.chat_id}`,
          text: item.message_text || '',
          sender: 'user',
          timestamp: timestamp
        } as ChatMessage];
      }

      // Handle AI Message (potentially containing Question and Causality)
      const msgs: ChatMessage[] = [];
      let aiText = item.message_text || '';
      let questionText = '';
      let metadata = item.metadata;
      if (typeof metadata === 'string') {
        try {
          metadata = JSON.parse(metadata);
        } catch (e) {
          console.warn('Failed to parse metadata string', e);
          metadata = {};
        }
      } else if (metadata && typeof metadata !== 'object') {
        // Handle cases where it might be some other raw format
        metadata = {};
      }

      const metadataObj = metadata as any;
      let causalityAnalysis = metadataObj?.causality_analysis;

      // Fallback/Augment from conversation JSON
      let conv = (item as any).conversation;

      // Parse if string
      if (typeof conv === 'string') {
        try {
          conv = JSON.parse(conv);
        } catch (e) {
          console.warn('Failed to parse conversation string', e);
          conv = null;
        }
      }

      if (conv) {
        try {
          const convObj = Array.isArray(conv) && conv.length > 0 ? conv[0] : conv;

          if (convObj) {
            // Extract Answer Text
            if (!aiText) {
              if (convObj.answer?.text) aiText = String(convObj.answer.text);
              else if (convObj.response) aiText = String(convObj.response); // Fallback based on sample
              else if (typeof convObj.answer === 'string') aiText = String(convObj.answer);
            }

            // Clean text if causality is embedded
            if (aiText) {
              const extracted = extractCausalityFromText(aiText);
              aiText = extracted.cleanText;
              if (extracted.causality && !causalityAnalysis) {
                causalityAnalysis = extracted.causality;
              }
            }

            // Extract Question Text
            if (convObj.question) {
              if (typeof convObj.question === 'string') {
                questionText = convObj.question;
              } else if (convObj.question?.text) {
                questionText = String(convObj.question.text);
              }
            }

            // Extract Causality Analysis
            if (!causalityAnalysis) {
              if (convObj.causality_analysis) {
                causalityAnalysis = convObj.causality_analysis;
              } else if (typeof convObj.answer === 'object' && convObj.answer?.causality_analysis) {
                causalityAnalysis = convObj.answer.causality_analysis;
              }
            }
          }
        } catch (e) {
          console.warn('Failed to parse conversation JSON', e);
        }
      }

      // Add synthesized question
      if (questionText) {
        msgs.push({
          id: `hist-q-${item.chat_id}`,
          text: questionText,
          sender: 'user',
          timestamp: timestamp
        });
      }

      const chatDataFilename = findChatDataFilename(metadataObj) || findChatDataFilename(conv);
      console.log(`[AIChatBot debug] Item ${item.chat_id} -> filename: ${chatDataFilename}`);

      // Extract relevant_messages from metadata or conversation (merged into metadataObj in some cases)
      // Since convObj is scoped inside the 'if(conv)' block, we should extract it there or use conv directly
      let relevantMessages = metadataObj?.relevant_messages;
      if (!relevantMessages && conv) {
        try {
          const convParsed = typeof conv === 'string' ? JSON.parse(conv) : conv;
          const convObjInner = Array.isArray(convParsed) && convParsed.length > 0 ? convParsed[0] : convParsed;
          relevantMessages = convParsed?.relevant_messages || convObjInner?.relevant_messages;
        } catch (e) { /* ignore */ }
      }

      // Add AI Message
      msgs.push({
        id: `hist-ai-${item.chat_id}`,
        text: aiText,
        sender: 'ai',
        timestamp: timestamp,
        causality_analysis: causalityAnalysis,
        sources: metadataObj?.source_urls || metadataObj?.sources,
        chat_data_filename: chatDataFilename,
        relatedComments: relevantMessages
      });

      return msgs;
    });
  };

  // Sync session data to messages
  useEffect(() => {
    if (activeSessionId && sessionData?.data && !isLoading) {
      const parsed = parseHistoryItems(sessionData.data);

      // Only update messages if:
      // 1. We have valid data (parsed.length > 0)
      // 2. OR we are explicitly switching sessions (so we trust the DB state, even if empty)
      // This prevents the "New Chat" glitch where stale empty DB data wipes out the live chat state.
      if (parsed.length > 0 || isSwitchingSession) {
        setMessages((prev) => {
          // Prevent stale DB snapshots from wiping newer in-memory messages.
          // This commonly happens right after sending a follow-up question when
          // the latest exchange is visible in UI but not persisted yet.
          if (!isSwitchingSession && parsed.length < prev.length) {
            return prev;
          }
          return parsed;
        });
      }

      setIsSwitchingSession(false);
    }
  }, [activeSessionId, sessionData, isLoading]);


  const uniqueSessions = useMemo(() => {
    const historyData = chatHistory?.data || [];
    const hasDbHistory = historyData.length > 0;

    // Group by session ID
    const sessions = new Map<string, any[]>();

    if (hasDbHistory) {
      historyData.forEach(item => {
        if (item.session_id) {
          if (!sessions.has(item.session_id)) {
            sessions.set(item.session_id, []);
          }
          sessions.get(item.session_id)?.push(item);
        }
      });
    }

    // Create unique session items
    const sessionItems: ChatroomAiChatInteractions[] = [];

    sessions.forEach((items, sessionId) => {
      // 1. Try to find AI message with chat_heading
      const aiMessageWithHeading = items.find(
        (i) => {
          let meta = i.metadata;
          if (typeof meta === 'string') {
            try { meta = JSON.parse(meta); } catch { return false; }
          }
          return (meta as any)?.chat_heading?.text;
        }
      );

      // 2. Fallback to first user message
      const firstUserMessage = items
        .filter(i => i.sender_type === 'user')
        .sort((a, b) => getSafeDate(a.message_time).getTime() - getSafeDate(b.message_time).getTime())[0];

      // 3. Fallback to any message
      const filebackMessage = items[0];

      // Construct the display item
      let chatHeading = '';
      if (aiMessageWithHeading) {
        let meta = aiMessageWithHeading.metadata;
        if (typeof meta === 'string') {
          try { meta = JSON.parse(meta); } catch { }
        }
        // Handle both nested .text and direct string versions
        chatHeading = (meta as any)?.chat_heading?.text || (meta as any)?.chat_heading || '';
      }

      const displayItem: ChatroomAiChatInteractions = {
        ...filebackMessage,
        session_id: sessionId,
        message_text: chatHeading || firstUserMessage?.message_text || 'New Chat',
        message_time: firstUserMessage?.message_time || filebackMessage?.message_time,
        sender_type: 'user' // Force to 'user' for sidebar
      };

      sessionItems.push(displayItem);
    });

    // Sort by latest message time (DB + optimistic)
    const sorted = sessionItems.sort(
      (a, b) => getSafeDate(b.message_time).getTime() - getSafeDate(a.message_time).getTime()
    );

    return sorted;
  }, [chatHistory]);

  const handleSend = async (message: string) => {
    if (!message.trim() || isLoading) return;

    // Generate session ID if not exists
    let currentSessionId = activeSessionId;
    if (!currentSessionId) {
      currentSessionId = uuidv4();
      setActiveSessionId(currentSessionId);
    }

    // Add user message locally (Optimistic)
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      text: message,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', hour12: true,
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    // Use streaming API
    try {
      // Create a temporary message for streaming response
      const tempAiMsgId = `ai-${uuidv4()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: tempAiMsgId,
          text: '',
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
          isCustomLoading: true, // Start with custom loading state
          loadingStatusText: 'processing...'
        }
      ]);

      const streamRequest = {
        question: message,
        stock_id: stockId,
        username: user?.email || undefined,
        session_id: currentSessionId,
        chat_time: new Date().toISOString(),
        chatbot_mode: 'chatroom'
      };

      let streamedSessionId: string | undefined;

      for await (const event of streamChatSentiment(streamRequest)) {
        console.log('Received event:', event); // Debug

        // Keep frontend session selection aligned with the backend persisted session id.
        const eventSessionId =
          event?.session_id ||
          event?.data?.session_id ||
          event?.payload?.session_id;
        if (eventSessionId) {
          streamedSessionId = String(eventSessionId);
        }

        // Handle generic status updates from ANY relevant event type
        // Check for answer/message in event, event.data, or event.payload
        const statusText =
          event.answer ||
          event.data?.answer ||
          event.payload?.answer ||
          event.message ||
          event.data?.message ||
          event.payload?.message;

        if (statusText) {
          console.log('Updating status to:', statusText); // Debug
          setMessages((prev) => {
            const target = prev.find(m => m.id === tempAiMsgId);
            console.log('Update target found:', !!target, 'TempID:', tempAiMsgId, 'All IDs:', prev.map(m => m.id));
            return prev.map(m => m.id === tempAiMsgId ? { ...m, loadingStatusText: statusText } : m)
          });
        }

        // Handle intermediate steps (continue loop)
        if (event.event_type === 'intermediate_data' || event.event_type === 'start' || event.event_type === 'step_complete') {
          continue;
        }

        // Handle Final Answer (Wait for answer_creation_complete or final)
        if (
          event.data_type === 'answer_creation_complete' ||
          event.event === 'final' ||
          event.event_type === 'final' ||
          event.type === 'final'
        ) {
          const finalData = event.data || event.payload || event;
          const finalSessionId = finalData?.session_id || streamedSessionId;

          let answerText = finalData.final_answer || finalData.answer || 'I could not generate an answer.';
          let causalityText = finalData.causality_analysis;

          // Check if embedded in text (legacy support)
          const extracted = extractCausalityFromText(answerText);
          answerText = extracted.cleanText;
          if (extracted.causality && !causalityText) {
            causalityText = extracted.causality;
          }

          // Update the specific message in place (dedupe-safe for cumulative/repeated final payloads)
          setMessages((prev) => prev.map((m) => {
            if (m.id !== tempAiMsgId) return m;
            return {
              ...m,
              text: mergeStreamingContent(String(m.text || ''), String(answerText || '')),
              sender: 'ai',
              timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
              causality_analysis: causalityText,
              chat_data_filename: finalData.chat_data_filename || finalData.final_answer_file,
              relatedComments: finalData.relevant_messages,
              isCustomLoading: false // Stop loading
            } as ChatMessage;
          }));

          if (finalSessionId && finalSessionId !== activeSessionId) {
            setActiveSessionId(String(finalSessionId));
          }

          // Break loop as we have the final answer, unless we want to consume trailing events
          break;
        }
      }

      // Refresh immediately, then retry a few times because heading metadata
      // can be persisted after the interaction row appears.
      if (refetchSession) refetchSession();
      if (refetchHistory) refetchHistory();
      HISTORY_REFETCH_RETRY_DELAYS_MS.forEach((delayMs) => {
        setTimeout(() => {
          if (refetchSession) refetchSession();
          if (refetchHistory) refetchHistory();
        }, delayMs);
      });

    } catch (error) {
      console.error('Streaming error', error);
      // Remove loading state and show error
      setMessages((prev) => {
        // Find if we have a pending loading message to convert to error, or add new one
        const hasPending = prev.some(m => m.isCustomLoading);
        if (hasPending) {
          return prev.map(m => m.isCustomLoading ? {
            ...m,
            text: 'Sorry, I encountered an error during streaming. Please try again.',
            isCustomLoading: false
          } : m);
        }
        return [
          ...prev,
          {
            id: `error-${Date.now()}`,
            text: 'Sorry, I encountered an error. Please try again later.',
            sender: 'ai',
            timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
          },
        ];
      });

    } finally {
      setIsLoading(false);
    }
  };

  const handleHistorySelect = (interaction: ChatroomAiChatInteractions) => {
    const selectedSessionId = interaction.session_id;
    if (!selectedSessionId) return;
    if (selectedSessionId === activeSessionId) return;

    // Switch session
    setIsSwitchingSession(true);
    setActiveSessionId(selectedSessionId);
    setPageLimit(SESSION_PAGE_SIZE); // Reset pagination
    setMessages([]); // Clear while loading
  };

  const handleLoadMore = () => {
    if (!isFetchingSession && sessionData?.data && sessionData.hasNextPage) {
      setPageLimit(prev => prev + SESSION_PAGE_SIZE);
    }
  };

  const handleNewChat = () => {
    setActiveSessionId(undefined);
    setMessages([]);
    setPageLimit(SESSION_PAGE_SIZE);
  };

  const hasMoreMessages = sessionData?.hasNextPage || false;

  return (
    <>
      <Box sx={styles.container}>
        <Box sx={styles.mainWrapper}>
          <AIChatBotHistorySidebar
            history={uniqueSessions}
            onSelect={handleHistorySelect}
            currentId={activeSessionId}
            onNewChat={handleNewChat}
          />
          <Box sx={styles.contentWrapper}>
            <AIChartBotHeader onFullscreenClick={() => setIsFullscreen(true)} />
            <AIChatBotContent
              messages={messages}
              isLoading={isLoading}
              isSwitchingSession={isSwitchingSession}
              onSend={handleSend}
              ticker={ticker}
              stockId={stockId}
              onLoadMore={handleLoadMore}
              hasMore={hasMoreMessages}
              onRefreshSession={() => refetchSession?.()}
            />
            {isSwitchingSession && (
              <Box sx={styles.loadingOverlay}>
                <CircularProgress size={40} sx={{ color: '#00af8e' }} />
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <AIChatBotModal
        open={isFullscreen}
        onClose={() => setIsFullscreen(false)}
        messages={messages}
        isLoading={isLoading}
        isSwitchingSession={isSwitchingSession}
        onSend={handleSend}
        ticker={ticker}
        stockId={stockId}
        history={uniqueSessions}
        activeChatId={activeSessionId}
        onHistorySelect={handleHistorySelect}
        onNewChat={handleNewChat}
        onRefreshSession={() => refetchSession?.()}
      />
    </>
  );
}

export default AIChartBot;

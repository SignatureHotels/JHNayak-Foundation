import { Stack, Box } from '@mui/material';
import { useMemo, useCallback, useEffect, useState } from 'react';
import { CopilotHeader, CopilotChatArea, CopilotInput } from './';
import CopilotHistorySidebar, { SidebarHistoryItem } from './CopilotHistorySidebar';
import { useCopilotStyles } from './Copilot.styles';
import { ChatMode } from '../../../../api-hooks/research-copilot/useResearchCopilotChat';
import { ChatMessage, ChatResponse, CompanyExecutiveSummary } from '@ef-workspace/shared-utility';
import { UseMutateFunction } from '@tanstack/react-query';
import { useResearchCopilotHistory } from '../../../../api-hooks/research-copilot/useResearchCopilotHistory';
import { getSafeDate } from '../../../../utils';
import apiClient from '../../../../utils/api-client';
import { useProfile } from '../../../../api-hooks/auth/useAuth';

interface CopilotProps {
  mode?: ChatMode;
  stockId?: number;
  messages: ChatMessage[];
  isLoading: boolean;
  sendMessage: UseMutateFunction<ChatResponse, Error, string, unknown>;
  onExpand?: () => void;
  isExpanded?: boolean;
  onDownload?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  flexHeight?: boolean;
  executiveSummary?: CompanyExecutiveSummary;
  sidebarMode?: 'overlay' | 'fixed';
  sidebarPosition?: 'left' | 'right';
  sessionId?: string;
  onLoadConversation?: (messages: ChatMessage[], sessionId: string) => void;
  onNewChat?: () => void;
  refetchHistory?: () => void;
  refreshSession?: () => void;
  isModal?: boolean;
}

const Copilot = ({
  mode = 'global',
  stockId,
  messages,
  isLoading,
  sendMessage,
  onExpand,
  isExpanded,
  onDownload,
  onZoomIn,
  onZoomOut,
  flexHeight = false,
  executiveSummary,
  sidebarMode = 'overlay',
  sidebarPosition = 'right',
  sessionId,
  onLoadConversation,
  onNewChat,
  refreshSession,
  isModal = false,
}: CopilotProps) => {
  const styles = useCopilotStyles(flexHeight);
  const [optimisticSessions, setOptimisticSessions] = useState<
    Record<string, { text: string; timestamp: string; cachedMessages?: ChatMessage[] }>
  >({});
  const { data: user } = useProfile();

  // Fetch History for sidebar (limit 500 to get comprehensive list)
  const { data: historyData } = useResearchCopilotHistory(mode, stockId, 500, 0);

  // Sync internal refetch with prop refetch if needed, but usually we just want to expose the internal one
  // or use the prop one. Since Copilot is the source of truth for history list, we use the local hook.

  // Track the current session optimistically so the sidebar item doesn't disappear
  // if the user switches to another session before history persistence catches up.
  useEffect(() => {
    if (!sessionId) return;
    const firstUserMsg = messages.find(
      (m) => m.role === 'user' && typeof m.content === 'string' && m.content.trim()
    );
    if (!firstUserMsg) return;
    const ts =
      typeof firstUserMsg.timestamp === 'string' &&
        !Number.isNaN(new Date(firstUserMsg.timestamp).getTime())
        ? firstUserMsg.timestamp
        : new Date().toISOString();

    setOptimisticSessions((prev) => {
      return {
        ...prev,
        [sessionId]: {
          text: firstUserMsg.content.trim() || 'New Chat',
          timestamp: ts,
          cachedMessages: messages,
        },
      };
    });
  }, [sessionId, messages]);

  // Remove optimistic items when backend history has caught up.
  useEffect(() => {
    if (!historyData || !Array.isArray(historyData) || historyData.length === 0) return;
    const persisted = new Set<string>();
    historyData.forEach((item: any) => {
      if (item?.session_id) persisted.add(String(item.session_id));
    });

    setOptimisticSessions((prev) => {
      const keys = Object.keys(prev);
      if (keys.length === 0) return prev;
      let changed = false;
      const next = { ...prev };
      keys.forEach((sid) => {
        if (persisted.has(sid)) {
          delete next[sid];
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [historyData]);

  // Map history to sidebar items (Grouped by Session)
  const sidebarHistory: SidebarHistoryItem[] = useMemo(() => {
    // Group items by session_id
    const sessionMap = new Map<string, any[]>();
    if (historyData && Array.isArray(historyData)) {
      historyData.forEach((item: any) => {
        const sId = item.session_id || 'unknown';
        if (!sessionMap.has(sId)) {
          sessionMap.set(sId, []);
        }
        sessionMap.get(sId)?.push(item);
      });
    }

    const sessions: SidebarHistoryItem[] = [];

    sessionMap.forEach((items, sessionId) => {
      // Sort items in session to find first/last
      const sortedItems = [...items].sort((a, b) => getSafeDate(a.message_time).getTime() - getSafeDate(b.message_time).getTime());
      const firstItem = sortedItems[0];
      const latestItem = sortedItems[sortedItems.length - 1];

      let text = 'New Chat';

      // 1. Try to get title from metadata of any item in session
      const itemWithHeading = items.find(i => i.metadata?.chat_heading?.text);
      if (itemWithHeading) {
        text = itemWithHeading.metadata.chat_heading.text;
      } else {
        // 2. Fallback to parsing first message's question
        try {
          const conv = typeof firstItem.conversation === 'string' ? JSON.parse(firstItem.conversation) : firstItem.conversation;
          const msgObj = Array.isArray(conv) ? conv[0] : conv;
          if (msgObj) {
            const q = msgObj.question?.text || msgObj.question || msgObj.content;
            if (q && typeof q === 'string') text = q;
            else if (q && q.text) text = q.text;
          }
        } catch (e) {
          // ignore
        }
      }

      sessions.push({
        id: sessionId, // Use sessionId as the unique ID for the sidebar list
        text: text,
        timestamp: latestItem.message_time,
        session_id: sessionId,
        originalItem: items // Store all s for this session
      });
    });

    // Add optimistic sessions that are not present in persisted history yet.
    const existing = new Set(
      sessions.map((s) => s.session_id).filter(Boolean) as string[]
    );
    Object.entries(optimisticSessions).forEach(([sid, meta]) => {
      if (!sid || existing.has(sid)) return;
      sessions.push({
        id: sid,
        text: meta.text || 'New Chat',
        timestamp: meta.timestamp || new Date().toISOString(),
        session_id: sid,
        originalItem: [],
      });
    });

    // Sort sessions by latest message time
    const sorted = sessions.sort(
      (a, b) => getSafeDate(b.timestamp).getTime() - getSafeDate(a.timestamp).getTime()
    );

    return sorted;
  }, [historyData, optimisticSessions]);

  // Handle history item selection
  const handleHistorySelect = useCallback(async (item: SidebarHistoryItem) => {
    if (!onLoadConversation) {
      console.warn('Missing onLoadConversation');
      return;
    }

    const targetSessionId = item.session_id || '';
    const sessionItemsFromDb = Array.isArray(item.originalItem) ? item.originalItem : [];

    // If this is an optimistic item (no DB items yet), load cached messages if we have them.
    if (targetSessionId && sessionItemsFromDb.length === 0) {
      const cached = optimisticSessions[targetSessionId]?.cachedMessages;
      if (cached && cached.length > 0) {
        onLoadConversation(cached, targetSessionId);
        return;
      }

      // Fallback: fetch this session's history from API and parse it.
      try {
        const username = user?.email;
        if (!username) {
          console.warn('Cannot fetch history: missing username');
          return;
        }
        const url =
          mode === 'stock' && stockId
            ? `/research-copilot/history/${stockId}?username=${encodeURIComponent(
                username
              )}&sessionId=${encodeURIComponent(targetSessionId)}`
            : `/research-copilot/history/portfolio/global?username=${encodeURIComponent(
                username
              )}&sessionId=${encodeURIComponent(targetSessionId)}`;
        const response = await apiClient.get(url);
        const fetchedItems = Array.isArray(response.data) ? response.data : [];
        // Re-run normal parsing path with fetched items.
        item = { ...item, originalItem: fetchedItems };
      } catch (e) {
        console.error('Failed to fetch session history:', e);
        return;
      }
    }

    try {
      const loadedMessages: ChatMessage[] = [];

      // Sort session items chronologically
      const sessionItems = Array.isArray(item.originalItem) ? item.originalItem : [];
      const sortedItems = [...sessionItems].sort((a, b) => {
        const timeA = getSafeDate(a.message_time).getTime();
        const timeB = getSafeDate(b.message_time).getTime();
        return timeA - timeB;
      });

      const extractValue = (val: any) => {
        if (typeof val === 'string') return val;
        if (!val) return '';
        return val.text || val.content || val.answer || val.response || val.question || '';
      };

      const extractTimestamp = (val: any, fallback: string) => {
        if (val?.timestamp) return val.timestamp;
        return fallback;
      };

      // Robust extraction of chat_data_filename (Deep Recursive)
      const findChatDataFilename = (obj: any): string | undefined => {
        if (!obj || typeof obj !== 'object') return undefined;
        if (obj.chat_data_filename && typeof obj.chat_data_filename === 'string') return obj.chat_data_filename;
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

      sortedItems.forEach((originalItem: any) => {
        let conv = originalItem.conversation;
        if (typeof conv === 'string') {
          try { conv = JSON.parse(conv); } catch (e) {
            console.error('Failed to parse conversation string:', e);
            return;
          }
        }

        const processEntry = (msgItem: any, idx: number) => {
          // Robustly identify question and answer text
          // Support various structures: {question: {text: ""}, answer: {text: ""}} or {role: "user", content: ""}
          const qText = extractValue(msgItem.question || (msgItem.role === 'user' ? msgItem.content || msgItem.text : null));
          const aText = extractValue(msgItem.answer || msgItem.response || (msgItem.role === 'assistant' || msgItem.role === 'ai' ? msgItem.content || msgItem.text : null));

          if (qText) {
            loadedMessages.push({
              id: `${originalItem.chat_id || sessionId}-user-${idx}`,
              role: 'user',
              content: qText,
              timestamp: extractTimestamp(msgItem.question, originalItem.message_time),
            });
          }

          if (aText) {
            // Find chat_data_filename from many possible locations
            const chatDataFilename = findChatDataFilename(msgItem) ||
              findChatDataFilename(msgItem.answer) ||
              findChatDataFilename(msgItem.response) ||
              findChatDataFilename(originalItem.metadata);

            loadedMessages.push({
              id: `${originalItem.chat_id || sessionId}-assistant-${idx}`,
              role: 'assistant',
              content: aText,
              timestamp: extractTimestamp(msgItem.answer || msgItem.response, originalItem.message_time),
              sources: msgItem.sources || msgItem.answer?.sources || msgItem.response?.sources || originalItem.metadata?.sources,
              main_source_urls: msgItem.main_source_urls || msgItem.answer?.main_source_urls || originalItem.metadata?.main_source_urls,
              causality_analysis: msgItem.causality_analysis || msgItem.answer?.causality_analysis || msgItem.response?.causality_analysis || originalItem.metadata?.causality_analysis,
              chat_data_filename: chatDataFilename,
              relatedComments: msgItem.relevant_messages || msgItem.answer?.relevant_messages || originalItem.metadata?.relevant_messages,
              csvDownloadLink: msgItem.csv_download_url || msgItem.answer?.csv_download_url || originalItem.metadata?.csv_download_url
            } as any);
          }
        };

        if (Array.isArray(conv)) {
          conv.forEach((entry, i) => processEntry(entry, i));
        } else if (conv && typeof conv === 'object') {
          processEntry(conv, 0);
        }
      });


      if (loadedMessages.length > 0) {
        onLoadConversation(loadedMessages, item.session_id || '');
      } else {
        console.warn('No messages extracted from the session items');
      }
    } catch (e) {
      console.error('Error during handleHistorySelect:', e);
    }
  }, [onLoadConversation, optimisticSessions, user?.email, mode, stockId]);

  // Handle new chat
  const handleNewChat = useCallback(() => {
    if (onNewChat) {
      onNewChat();
    }
  }, [onNewChat]);

  // Sidebar Component for internal use (Fixed mode)
  const renderSidebar = () => (
    <Box sx={styles.sidebarContainer(sidebarMode, sidebarPosition)}>
      <CopilotHistorySidebar
        history={sidebarHistory}
        onSelect={handleHistorySelect}
        onNewChat={handleNewChat}
        currentId={sessionId}
      />
    </Box>
  );

  return (
    <Stack direction="column" sx={styles.container}>
      {/* Header with History Dropdown */}
      <CopilotHeader
        onExpand={onExpand}
        isExpanded={isExpanded}
        onDownload={onDownload}
        onZoomIn={onZoomIn}
        onZoomOut={onZoomOut}
        messages={messages}
        executiveSummary={executiveSummary}
        stockId={stockId}
        mode={mode}
        history={sidebarHistory}
        onSelectHistory={handleHistorySelect}
        onNewChat={handleNewChat}
        sessionId={sessionId}
        showHistoryButton={sidebarMode !== 'fixed'}
        isModal={isModal}
      />

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative', flexDirection: 'row' }}>
        {/* Left Sidebar (Fixed) - Only for non-overlay modes if still needed */}
        {sidebarMode === 'fixed' && sidebarPosition === 'left' && renderSidebar()}

        <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', overflow: 'hidden' }}>
          <CopilotChatArea
            messages={messages}
            isLoading={isLoading}
            mode={mode}
            stockId={stockId}
            onSend={sendMessage}
            onRefreshSession={refreshSession}
          />
          <CopilotInput onSend={sendMessage} isLoading={isLoading} />
        </Box>

        {/* Right Sidebar (Fixed) */}
        {sidebarMode === 'fixed' && sidebarPosition === 'right' && renderSidebar()}
      </Box>
    </Stack>
  );
};

export default Copilot;

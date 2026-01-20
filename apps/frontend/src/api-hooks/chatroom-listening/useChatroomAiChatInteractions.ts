import { ChatroomAiChatInteractions, PaginatedResponse } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useChatroomAiChatInteractions = (
  stockId: number,
  limit?: number,
  offset?: number,
  sessionId?: string,
  username?: string
) => {
  const query = chatroomListeningQueries.aiChatInteractions(stockId, limit, offset, sessionId, username);
  return useApiQuery<PaginatedResponse<ChatroomAiChatInteractions>>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


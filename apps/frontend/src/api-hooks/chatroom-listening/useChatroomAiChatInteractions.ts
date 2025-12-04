import { ChatroomAiChatInteractions } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const useChatroomAiChatInteractions = (stockId: number) => {
  const query = chatroomListeningQueries.aiChatInteractions(stockId);
  return usePortfolioQueryWithAutoRefresh<ChatroomAiChatInteractions[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


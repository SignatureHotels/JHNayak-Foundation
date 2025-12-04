import { ChatroomAiChatInteractions } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useChatroomAiChatInteractions = (stockId: number) => {
  const query = chatroomListeningQueries.aiChatInteractions(stockId);
  return useApiQuery<ChatroomAiChatInteractions[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


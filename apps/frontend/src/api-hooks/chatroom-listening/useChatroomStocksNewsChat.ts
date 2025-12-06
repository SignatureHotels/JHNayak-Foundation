import { ChatroomStocksNewsChat } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useChatroomStocksNewsChat = (stockId: number) => {
  const query = chatroomListeningQueries.stocksNewsChat(stockId);
  return useApiQuery<ChatroomStocksNewsChat[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


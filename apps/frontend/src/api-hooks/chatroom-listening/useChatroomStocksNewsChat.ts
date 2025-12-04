import { ChatroomStocksNewsChat } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const useChatroomStocksNewsChat = (stockId: number) => {
  const query = chatroomListeningQueries.stocksNewsChat(stockId);
  return usePortfolioQueryWithAutoRefresh<ChatroomStocksNewsChat[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


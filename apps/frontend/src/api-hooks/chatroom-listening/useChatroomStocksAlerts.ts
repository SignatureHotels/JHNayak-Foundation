import { ChatroomStocksAlerts } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const useChatroomStocksAlerts = (stockId: number) => {
  const query = chatroomListeningQueries.stocksAlerts(stockId);
  return usePortfolioQueryWithAutoRefresh<ChatroomStocksAlerts[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


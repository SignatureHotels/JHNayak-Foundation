import { ChatroomStocksAlerts } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useChatroomStocksAlerts = (stockId: number) => {
  const query = chatroomListeningQueries.stocksAlerts(stockId);
  return useApiQuery<ChatroomStocksAlerts[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


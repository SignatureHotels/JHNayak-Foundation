import { StocksPriceDataHistory } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksPriceDataHistory = (stockId: number) => {
  const query = chatroomListeningQueries.priceDataHistory(stockId);
  return useApiQuery<StocksPriceDataHistory[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


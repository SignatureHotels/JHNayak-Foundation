import { StocksPriceDataHistory } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const useStocksPriceDataHistory = (stockId: number) => {
  const query = chatroomListeningQueries.priceDataHistory(stockId);
  return usePortfolioQueryWithAutoRefresh<StocksPriceDataHistory[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


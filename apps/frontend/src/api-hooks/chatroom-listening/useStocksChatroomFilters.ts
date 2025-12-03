import { StocksChatroomFilters } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const useStocksChatroomFilters = () => {
  const query = chatroomListeningQueries.filters();
  return usePortfolioQueryWithAutoRefresh<StocksChatroomFilters[]>(
    query.queryKey,
    query.queryFn,
    false
  );
};


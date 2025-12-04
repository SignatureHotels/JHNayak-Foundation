import { StocksChatroomFilters } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksChatroomFilters = () => {
  const query = chatroomListeningQueries.filters();
  return useApiQuery<StocksChatroomFilters[]>(
    query.queryKey,
    query.queryFn,
    false,
    {}
  );
};


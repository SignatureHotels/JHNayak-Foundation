import { StocksWordCloudMetrics } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const useStocksWordCloudMetrics = (stockId: number) => {
  const query = chatroomListeningQueries.wordCloudMetrics(stockId);
  return usePortfolioQueryWithAutoRefresh<StocksWordCloudMetrics[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


import { StocksWordCloudMetrics } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksWordCloudMetrics = (
  stockId: number,
  shouldFetchWhenInView = false
) => {
  const query = chatroomListeningQueries.wordCloudMetrics(stockId);
  return useApiQuery<StocksWordCloudMetrics[]>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      enabled: !!stockId,
    }
  );
};


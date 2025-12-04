import { StocksSentimentAnalysis } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksSentimentAnalysis = (stockId: number) => {
  const query = chatroomListeningQueries.sentimentAnalysis(stockId);
  return useApiQuery<StocksSentimentAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


import { StocksSentimentAnalysis } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksSentimentAnalysis = (
  stockId: number,
  filters?: {
    startDate?: string;
    endDate?: string;
    sentimentLabel?: string;
  }
) => {
  const query = chatroomListeningQueries.sentimentAnalysis(stockId, filters);
  return useApiQuery<StocksSentimentAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


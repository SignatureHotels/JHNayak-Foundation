import { StocksSentimentAnalysis } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const useStocksSentimentAnalysis = (stockId: number) => {
  const query = chatroomListeningQueries.sentimentAnalysis(stockId);
  return usePortfolioQueryWithAutoRefresh<StocksSentimentAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};


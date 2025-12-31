import { StocksSentimentLatest } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksSentimentLatest = (stockId: number) => {
    const query = chatroomListeningQueries.stocksSentimentLatest(stockId);
    return useApiQuery<StocksSentimentLatest[]>(
        query.queryKey,
        query.queryFn,
        false,
        {
            enabled: !!stockId,
        }
    );
};

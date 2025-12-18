import { ChatroomStocksChatSentiments } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useChatroomStocksChatSentiments = (
    stockId: number,
    filters?: { startDate?: string; endDate?: string }
) => {
    const query = chatroomListeningQueries.stocksChatSentiments(stockId, filters);
    return useApiQuery<ChatroomStocksChatSentiments[]>(
        query.queryKey,
        query.queryFn,
        false,
        {
            enabled: !!stockId,
        }
    );
};

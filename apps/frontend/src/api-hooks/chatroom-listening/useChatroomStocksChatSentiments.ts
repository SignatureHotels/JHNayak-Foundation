import { ChatroomStocksChatSentiments } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useChatroomStocksChatSentiments = (stockId: number) => {
    const query = chatroomListeningQueries.stocksChatSentiments(stockId);
    return useApiQuery<ChatroomStocksChatSentiments[]>(
        query.queryKey,
        query.queryFn,
        false,
        {
            enabled: !!stockId,
        }
    );
};

import { useApiQuery } from '../../hooks/useApiQuery';
import { getStockMetadata } from '../../api/chatroom-listening/chatroom-listening';

export const useStockMetadata = (stockId: number) => {
    return useApiQuery(
        ['stock-metadata', stockId],
        (apiClient) => getStockMetadata(apiClient, stockId),
        false,
        {
            enabled: !!stockId,
            staleTime: 60 * 60 * 1000, // Cache for 1 hour
        }
    );
};

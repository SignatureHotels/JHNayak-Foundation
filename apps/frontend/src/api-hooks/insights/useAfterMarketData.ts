import { useQuery } from '@tanstack/react-query';
import apiClient from '../../utils/api-client';
import { getAfterMarketData } from '../../api/insights/insights';

export const useAfterMarketData = (
    stockId: number,
    enabled = true
) => {

    return useQuery({
        queryKey: ['after-market-data', stockId],
        queryFn: () => getAfterMarketData(apiClient, stockId),
        enabled: enabled && !!stockId,
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchOnWindowFocus: false,
    });
};

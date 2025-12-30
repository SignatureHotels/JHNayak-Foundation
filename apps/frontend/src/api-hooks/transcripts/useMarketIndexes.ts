import { useApiQuery } from '../../hooks/useApiQuery';
import { transcriptsQueries } from '../../api/transcripts';

export const useMarketIndexes = () => {
    const { queryKey, queryFn } = transcriptsQueries.getMarketIndexes();

    return useApiQuery(queryKey, queryFn, false, {
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};

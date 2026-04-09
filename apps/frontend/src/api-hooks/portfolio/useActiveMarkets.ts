import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useActiveMarkets = (userId: number, options?: ApiQueryOptions<string[], Error>) => {
    const query = portfolioQueries.activeMarkets(userId);
    return useApiQuery<string[], Error>(
        query.queryKey,
        query.queryFn,
        false,
        {
            ...options,
            enabled: options?.enabled !== undefined ? options.enabled : !!userId,
            staleTime: 60000,
        }
    );
};

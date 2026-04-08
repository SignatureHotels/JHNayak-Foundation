import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useActiveMarkets = (userId: number) => {
    const query = portfolioQueries.activeMarkets(userId);
    return useApiQuery<string[]>(
        query.queryKey,
        query.queryFn,
        false,
        {
            enabled: !!userId,
            staleTime: 30000,
        }
    );
};

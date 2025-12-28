import { UserPortfolio } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useUserPortfolios = (userId: number) => {
    const query = portfolioQueries.userPortfolios(userId);
    return useApiQuery<UserPortfolio[]>(
        query.queryKey,
        query.queryFn,
        false,
        {
            enabled: !!userId,
        }
    );
};

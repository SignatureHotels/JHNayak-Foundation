import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updatePortfolio } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';
import { UpdatePortfolioRequest } from '@ef-workspace/shared-utility';

export const useUpdatePortfolio = () => {
    const apiClient = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, request }: { id: number; request: UpdatePortfolioRequest }) =>
            updatePortfolio(apiClient, id, request),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['user-portfolios'] });
            // Invalidate all portfolio-related queries (summary, details, sector allocation, etc)
            // Since all portfolio queries in query-constants start with 'portfolio', a prefix match handles them all.
            queryClient.invalidateQueries({ queryKey: ['portfolio'] });
            queryClient.invalidateQueries({ queryKey: ['user'] });
            queryClient.invalidateQueries({ queryKey: ['global-watchlist'] });
        },
    });
};

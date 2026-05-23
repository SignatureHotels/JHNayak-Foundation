import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import { createPortfolio } from '../../api/portfolio/portfolio';
import { CreatePortfolioRequest } from '@ef-workspace/shared-utility';

/**
 * Hook to create a new portfolio
 * This is a mutation hook that creates a portfolio and invalidates related queries
 */
export const useCreatePortfolio = () => {
    const apiClient = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (request: CreatePortfolioRequest) => {
            if (!apiClient) {
                throw new Error('API client cannot be empty');
            }
            return createPortfolio(apiClient, request);
        },
        onSuccess: () => {
            // Invalidate the user portfolios query to refetch updated data
            queryClient.invalidateQueries({ queryKey: ['user-portfolios'] });
            // Invalidate all portfolio-related queries (summary, details, sector allocation, etc)
            queryClient.invalidateQueries({ queryKey: ['portfolio'] });
            queryClient.invalidateQueries({ queryKey: ['user'] });
            queryClient.invalidateQueries({ queryKey: ['global-watchlist'] });
        },
    });
};

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deletePortfolio } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';

export const useDeletePortfolio = () => {
    const apiClient = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => deletePortfolio(apiClient, id),
        onSuccess: () => {
            // Invalidate user portfolios to refresh any lists
            queryClient.invalidateQueries({ queryKey: ['user-portfolios'] });
            // Also invalidate general portfolio data just in case
            queryClient.invalidateQueries({ queryKey: ['portfolio'] });
            queryClient.invalidateQueries({ queryKey: ['user'] });
            queryClient.invalidateQueries({ queryKey: ['global-watchlist'] });
        },
    });
};

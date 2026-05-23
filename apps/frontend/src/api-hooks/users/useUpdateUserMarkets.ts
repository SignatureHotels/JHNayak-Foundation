import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateUserMarkets, USERS_QUERY_KEYS } from '../../api/users';
import { useApiClient } from '../../providers/ApiClientProvider';

export function useUpdateUserMarkets() {
    const apiClient = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ userId, marketNames }: { userId: number, marketNames: string[] }) =>
            updateUserMarkets(apiClient, userId, marketNames),
        onSuccess: (_, variables) => {
            // Avoid stale one-market cache flashing in UI before refetch completes (must match GET /users/:id/markets shape).
            queryClient.setQueryData(USERS_QUERY_KEYS.user_markets(variables.userId), {
                success: true,
                markets: variables.marketNames,
            });
            queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.user_markets(variables.userId) });
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'active-markets', variables.userId],
            });
            queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.all_users() });
            
            // Invalidate all market-restricted data types to ensure instant UI updates
            queryClient.invalidateQueries({ queryKey: ['user-stocks-details'] });
            queryClient.invalidateQueries({ queryKey: ['portfolio-stocks-details'] });
            queryClient.invalidateQueries({ queryKey: ['user-news'] });
            queryClient.invalidateQueries({ queryKey: ['user-alerts'] });
            queryClient.invalidateQueries({ queryKey: ['user-earnings'] });
            queryClient.invalidateQueries({ queryKey: ['user-allocation'] });
            queryClient.invalidateQueries({ queryKey: ['user-drawdown-trend'] });
            queryClient.invalidateQueries({ queryKey: ['market-summary'] });
        },
    });
}

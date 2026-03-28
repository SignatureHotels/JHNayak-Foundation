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
            queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.user_markets(variables.userId) });
            queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.all_users() });
        },
    });
}

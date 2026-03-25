import { useMutation, useQueryClient } from '@tanstack/react-query';
import { revokeMarket, USERS_QUERY_KEYS } from '../../api/users';
import { useApiClient } from '../../providers/ApiClientProvider';

export function useRevokeMarket() {
    const queryClient = useQueryClient();
    const apiClient = useApiClient();

    return useMutation({
        mutationFn: ({ userId, marketName }: { userId: number; marketName: string }) => 
            revokeMarket(apiClient, userId, marketName),
        onSuccess: (_, { userId }) => {
            queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.user_markets(userId) });
        },
    });
}

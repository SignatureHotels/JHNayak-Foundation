import { useMutation, useQueryClient } from '@tanstack/react-query';
import { assignMarket, USERS_QUERY_KEYS } from '../../api/users';
import type { AssignMarketRequest } from '@ef-workspace/shared-utility';
import { useApiClient } from '../../providers/ApiClientProvider';

export function useAssignMarket() {
    const queryClient = useQueryClient();
    const apiClient = useApiClient();

    return useMutation({
        mutationFn: ({ userId, data }: { userId: number; data: AssignMarketRequest }) => 
            assignMarket(apiClient, userId, data),
        onSuccess: (_, { userId }) => {
            queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.user_markets(userId) });
        },
    });
}

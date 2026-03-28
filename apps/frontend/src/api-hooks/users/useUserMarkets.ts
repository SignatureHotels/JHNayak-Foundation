import { useQuery } from '@tanstack/react-query';
import { getUserMarkets, USERS_QUERY_KEYS } from '../../api/users';
import { useApiClient } from '../../providers/ApiClientProvider';

export function useUserMarkets(userId: number | null) {
    const apiClient = useApiClient();
    return useQuery({
        queryKey: USERS_QUERY_KEYS.user_markets(userId as number),
        queryFn: () => getUserMarkets(apiClient, userId as number),
        enabled: !!userId,
    });
}

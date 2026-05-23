import { useQuery } from '@tanstack/react-query';
import { getUsers, USERS_QUERY_KEYS } from '../../api/users';
import { useApiClient } from '../../providers/ApiClientProvider';

export function useUsers() {
    const apiClient = useApiClient();
    return useQuery({
        queryKey: USERS_QUERY_KEYS.all_users(),
        queryFn: () => getUsers(apiClient),
    });
}

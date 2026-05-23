import { useQuery } from '@tanstack/react-query';
import { getAvailableMarkets } from '../../api/users';
import { useApiClient } from '../../providers/ApiClientProvider';

export function useAvailableMarkets() {
    const apiClient = useApiClient();
    return useQuery({
        queryKey: ['available_markets'],
        queryFn: () => getAvailableMarkets(apiClient),
    });
}

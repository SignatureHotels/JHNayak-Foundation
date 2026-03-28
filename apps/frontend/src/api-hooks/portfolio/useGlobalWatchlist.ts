import { useQuery } from '@tanstack/react-query';
import { getGlobalWatchlist } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';

export const useGlobalWatchlist = (userId: number, country?: string) => {
  const apiClient = useApiClient();
  return useQuery({
    queryKey: ['global-watchlist', userId, country],
    queryFn: () => getGlobalWatchlist(apiClient, userId, country),
    enabled: !!userId,
  });
};

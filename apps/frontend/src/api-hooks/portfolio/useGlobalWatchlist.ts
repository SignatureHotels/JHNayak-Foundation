import { useQuery } from '@tanstack/react-query';
import { getGlobalWatchlist } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';

export const useGlobalWatchlist = (
  userId: number,
  country?: string,
  options?: { enabled?: boolean }
) => {
  const apiClient = useApiClient();
  return useQuery({
    // `ispeer_false`: API returns only rows with ingest_db.stocks.is_peer = false.
    queryKey: ['global-watchlist', 'ispeer_false', userId, country],
    queryFn: () => getGlobalWatchlist(apiClient, userId, country),
    enabled: (options?.enabled ?? true) && !!userId,
  });
};

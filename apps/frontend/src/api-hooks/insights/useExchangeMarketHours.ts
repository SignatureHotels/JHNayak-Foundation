import { useQuery } from '@tanstack/react-query';
import { getExchangeMarketHours } from '../../api/insights/insights';
import { useApiClient } from '../../providers/ApiClientProvider';
import { INSIGHTS_QUERY_KEYS } from '../../api/insights/query-constants';

const MARKET_HOURS_STALE_MS = 5 * 60 * 1000;

export const useExchangeMarketHours = () => {
  const apiClient = useApiClient();

  return useQuery({
    queryKey: INSIGHTS_QUERY_KEYS.EXCHANGE_MARKET_HOURS(),
    queryFn: () => getExchangeMarketHours(apiClient),
    staleTime: MARKET_HOURS_STALE_MS,
    refetchInterval: MARKET_HOURS_STALE_MS,
    refetchIntervalInBackground: true,
  });
};

import { MarketSummary } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useMarketSummary = (countryName: string, options?: ApiQueryOptions<MarketSummary[], Error>) => {
  const query = portfolioQueries.marketSummary(countryName);
  return useApiQuery<MarketSummary[], Error>(
    query.queryKey,
    query.queryFn,
    false,
    {
      ...options,
      enabled: (options?.enabled !== undefined ? options.enabled : true) && !!countryName,
      /** Avoid refetch churn; market summary is server-cached too. */
      staleTime: options?.staleTime ?? 30_000,
    }
  );
};

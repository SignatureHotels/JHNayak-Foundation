import { MarketSummary } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useMarketSummary = (countryName: string, options?: { enabled?: boolean }) => {
  const query = portfolioQueries.marketSummary(countryName);
  return useApiQuery<MarketSummary[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: (options?.enabled !== undefined ? options.enabled : true) && !!countryName,
      staleTime: 60000,
    }
  );
};

import { TickerSearch } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useTickerSearch = (query?: string, limit?: number, offset?: number, options?: { enabled?: boolean }) => {
  const tickerQuery = portfolioQueries.tickerSearch(query, limit, offset);
  return useApiQuery<TickerSearch[]>(
    tickerQuery.queryKey,
    tickerQuery.queryFn,
    false,
    {
      enabled: options?.enabled !== undefined ? options.enabled : true,
      staleTime: 300000, // 5 minutes cache
    }
  );
};

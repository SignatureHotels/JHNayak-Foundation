import { MarketAiAnalysis } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useMarketAiAnalysis = (
  marketName: string,
  shouldFetchWhenInView = false
) => {
  const query = portfolioQueries.marketAiAnalysis(marketName);
  return useApiQuery<MarketAiAnalysis[]>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      enabled: !!marketName,
    }
  );
};

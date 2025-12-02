import { IndustryAverageMetricValues } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const useIndustryAverageMetricValues = (sector: string) => {
  const query = portfolioQueries.industryAverageMetricValues(sector);
  return usePortfolioQueryWithAutoRefresh<IndustryAverageMetricValues[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!sector,
    }
  );
};


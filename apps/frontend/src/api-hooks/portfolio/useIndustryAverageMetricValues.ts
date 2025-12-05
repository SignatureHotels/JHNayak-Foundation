import { IndustryAverageMetricValues } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useIndustryAverageMetricValues = (sector: string) => {
  const query = portfolioQueries.industryAverageMetricValues(sector);
  return useApiQuery<IndustryAverageMetricValues[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!sector,
    }
  );
};


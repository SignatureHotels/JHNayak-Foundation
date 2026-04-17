import { useQuery } from '@tanstack/react-query';
import { StockIngestionJobProgress } from '@ef-workspace/shared-utility';
import { getStockIngestionJobs } from '../../api/portfolio/portfolio';
import { PORTFOLIO_QUERY_KEYS } from '../../api/portfolio/query-constants';
import { useApiClient } from '../../providers/ApiClientProvider';

export const useStockIngestionJobs = (
  limit = 50,
  refetchIntervalMs: number | false = 10000,
  enabled = true
) => {
  const apiClient = useApiClient();

  return useQuery<StockIngestionJobProgress[], Error>({
    queryKey: PORTFOLIO_QUERY_KEYS.INGESTION_JOBS(limit),
    queryFn: () => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }

      return getStockIngestionJobs(apiClient, limit);
    },
    enabled: enabled && !!apiClient,
    refetchInterval: enabled ? refetchIntervalMs : false,
  });
};

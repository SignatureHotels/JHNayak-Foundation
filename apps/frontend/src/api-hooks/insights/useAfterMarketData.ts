import { getAfterMarketData } from '../../api/insights/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useAfterMarketData = (
  stockId: number,
  enabled = true,
  shouldFetchWhenInView = false
) => {
  return useApiQuery(
    ['after-market-data', stockId],
    (apiClient) => getAfterMarketData(apiClient, stockId),
    shouldFetchWhenInView,
    {
      enabled: enabled && !!stockId,
      refetchOnWindowFocus: false,
    }
  );
};

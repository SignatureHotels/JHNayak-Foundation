import { useQuery } from '@tanstack/react-query';
import { IngestionStatusResponse } from '@ef-workspace/shared-utility';
import { getIngestionStatus } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';

export const useIngestionStatus = (jobId: number | null) => {
  const apiClient = useApiClient();

  return useQuery<IngestionStatusResponse, Error>({
    queryKey: ['portfolio', 'ingestion', 'status', jobId],
    queryFn: () => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return getIngestionStatus(apiClient, jobId!);
    },
    enabled: !!jobId && !!apiClient,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === 'success' || status === 'failed') {
        return false;
      }
      return 5000;
    },
  });
};

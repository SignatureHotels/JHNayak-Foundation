import { useMutation } from '@tanstack/react-query';
import { IngestionTriggerRequest, IngestionTriggerResponse } from '@ef-workspace/shared-utility';
import { triggerIngestion } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';

export const useTriggerIngestion = () => {
  const apiClient = useApiClient();

  return useMutation<IngestionTriggerResponse, Error, IngestionTriggerRequest>({
    mutationFn: (request: IngestionTriggerRequest) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return triggerIngestion(apiClient, request);
    },
  });
};

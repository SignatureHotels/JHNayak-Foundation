import { useMutation } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import {
  compareStocks,
  CompareStocksRequest,
  CompareStocksResponse,
} from '../../api/compare-stocks';

export const useCompareStocks = () => {
  const apiClient = useApiClient();

  return useMutation<CompareStocksResponse, Error, CompareStocksRequest>({
    mutationFn: (request: CompareStocksRequest) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return compareStocks(apiClient, request);
    },
  });
};

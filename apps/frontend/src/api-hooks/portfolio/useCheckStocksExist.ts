import { useMutation } from '@tanstack/react-query';
import { checkTickersExist } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';

export const useCheckStocksExist = () => {
  const apiClient = useApiClient();

  return useMutation<Record<string, boolean>, Error, string[]>({
    mutationFn: (tickers: string[]) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return checkTickersExist(apiClient, tickers);
    },
  });
};

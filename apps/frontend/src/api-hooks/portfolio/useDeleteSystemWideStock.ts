import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import { deleteSystemWideStock } from '../../api/portfolio/portfolio';

export const useDeleteSystemWideStock = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (stockId: number) => {
      if (!apiClient) {
        throw new Error('API client is not initialized');
      }
      return deleteSystemWideStock(apiClient, stockId);
    },
    onSuccess: (_, stockId) => {
      // Invalidate everything related to portfolio and user to ensure 
      // Market Summary, Portfolio Summary, and Stock Lists all refresh.
      queryClient.invalidateQueries({
        queryKey: ['portfolio'],
      });
      queryClient.invalidateQueries({
        queryKey: ['user-portfolios'],
      });
      queryClient.invalidateQueries({
        queryKey: ['global-watchlist'],
      });
      // Also clear any cached user-specific stock details
      queryClient.invalidateQueries({
        queryKey: ['user'],
      });
    },
  });
};

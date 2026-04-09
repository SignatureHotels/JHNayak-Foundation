import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import { addStocksToPortfolio } from '../../api/portfolio/portfolio';

export const useAddStocksToPortfolio = () => {
    const apiClient = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, tickers }: { id: number; tickers: string[] }) =>
            addStocksToPortfolio(apiClient, id, { tickers }),
        onSuccess: (_, variables) => {
            // Invalidate relevant queries to refresh the UI
            queryClient.invalidateQueries({ queryKey: ['portfolioStocksDetails'] });
            queryClient.invalidateQueries({ queryKey: ['userPortfolios'] });
            queryClient.invalidateQueries({ queryKey: ['globalWatchlist'] });
            queryClient.invalidateQueries({ queryKey: ['activeMarkets'] });
        },
    });
};

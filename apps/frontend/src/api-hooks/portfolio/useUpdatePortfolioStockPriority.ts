import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updatePortfolioStockPriority, updateGlobalStockPriority } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';
import { UpdatePortfolioStockPriorityRequest } from '@ef-workspace/shared-utility';
import { useProfile } from '../auth/useAuth';

export const useUpdatePortfolioStockPriority = () => {
    const apiClient = useApiClient();
    const queryClient = useQueryClient();
    const { data: profile } = useProfile();

    return useMutation({
        mutationFn: ({
            portfolioId,
            stockId,
            request,
            isGlobal
        }: {
            portfolioId: number;
            stockId: number;
            request: UpdatePortfolioStockPriorityRequest;
            isGlobal?: boolean;
        }) => {
            if (isGlobal) {
                return updateGlobalStockPriority(apiClient, profile?.user_id || 0, stockId, request) as Promise<any>;
            }
            return updatePortfolioStockPriority(apiClient, portfolioId, stockId, request) as Promise<any>;
        },
        onMutate: async ({ portfolioId, stockId, request }) => {
            // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
            await queryClient.cancelQueries({ queryKey: ['portfolio', 'stocks-details', 'infinite'] });
            await queryClient.cancelQueries({ queryKey: ['user', 'stocks-details', 'infinite'] });
            await queryClient.cancelQueries({ queryKey: ['global-watchlist'] });

            // Snapshot the previous values
            // 1. Portfolio-specific
            const previousPortfolioStocks = queryClient.getQueryData(['portfolio', 'stocks-details', 'infinite', portfolioId]);
            
            // 2. Market View (all possible country caches)
            const previousUserStocks = queryClient.getQueriesData({ queryKey: ['user', 'stocks-details', 'infinite'] });

            // Helper function to update stock in infinite pages structure
            const updateInfiniteData = (old: any) => {
                if (!old || !old.pages) return old;

                return {
                    ...old,
                    pages: old.pages.map((page: any) => ({
                        ...page,
                        data: page.data.map((stock: any) =>
                            stock.stock_id === stockId ? { ...stock, priority: request.priority } : stock
                        )
                    }))
                };
            };

            // Optimistically update portfolio stocks details
            if (portfolioId) {
                queryClient.setQueryData(['portfolio', 'stocks-details', 'infinite', portfolioId], updateInfiniteData);
            }

            // Optimistically update global watchlist (it can have multiple cache entries for different filters/countries)
            queryClient.setQueriesData({ queryKey: ['global-watchlist'] }, (old: any) => {
                if (!old) return old;
                if (Array.isArray(old)) {
                    return old.map((stock: any) =>
                        stock.stock_id === stockId ? { ...stock, priority: request.priority } : stock
                    );
                }
                return old;
            });

            // Optimistically update user stocks details (Market view - all countries)
            queryClient.setQueriesData({ queryKey: ['user', 'stocks-details', 'infinite'] }, updateInfiniteData);

            return { previousPortfolioStocks, previousUserStocks };
        },
        onError: (err, variables, context: any) => {
            // Rollback to the previous state on error
            if (context?.previousPortfolioStocks) {
                queryClient.setQueryData(
                    ['portfolio', 'stocks-details', 'infinite', variables.portfolioId],
                    context.previousPortfolioStocks
                );
            }
            if (context?.previousUserStocks) {
                context.previousUserStocks.forEach(([queryKey, data]: [any, any]) => {
                    queryClient.setQueryData(queryKey, data);
                });
            }
        },
        onSettled: (data, error, variables) => {
            // Invalidate specifically the list queries
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'stocks-details', 'infinite'],
            });
            queryClient.invalidateQueries({
                queryKey: ['user', 'stocks-details', 'infinite'],
            });
            queryClient.invalidateQueries({
                queryKey: ['global-watchlist'],
            });
            
            // Summaries might need refresh too
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'summary'],
            });
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'market-summary'],
            });
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'holdings-identifiers'],
            });
        },
    });
};

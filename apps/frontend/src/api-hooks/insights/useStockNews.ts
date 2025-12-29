import { useInfiniteQuery } from '@tanstack/react-query';
import { PortfolioStocksMarketNews, PaginatedResponse } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useMemo } from 'react';

export const useStockNews = (stockId: number, limit = 100, enabled = true) => {
    const apiClient = useApiClient();

    const query = useInfiniteQuery<PaginatedResponse<PortfolioStocksMarketNews>>({
        queryKey: ['insights', 'news', 'infinite', stockId, limit],
        queryFn: ({ pageParam = 0 }) => {
            if (!apiClient) {
                throw new Error('API client cannot be empty');
            }
            return insightsQueries.stocksNews(stockId, limit, pageParam as number).queryFn(apiClient);
        },
        initialPageParam: 0,
        getNextPageParam: (lastPage) => {
            if (!lastPage.hasNextPage) return undefined;
            // Service returns 1-based page. Next offset = page * limit
            return lastPage.page * limit;
        },
        enabled: !!stockId && !!apiClient && enabled,
    });

    const { data, isLoading, error, isFetching, fetchNextPage, hasNextPage, isFetchingNextPage } = query;

    const stockNews = useMemo<PortfolioStocksMarketNews[]>(() => {
        if (!data) {
            return [];
        }
        return data.pages.flatMap((page) => page.data);
    }, [data]);

    return {
        data: stockNews,
        isLoading: enabled ? isLoading : false,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isFetching,
        isInitialLoading: isLoading && !isFetchingNextPage,
    };
};

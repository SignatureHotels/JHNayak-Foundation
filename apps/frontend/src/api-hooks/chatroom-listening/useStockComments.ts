import { useMutation } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import { searchStockComments, searchStockCommentsV2, downloadStockCommentsCsv } from '../../api/chatroom-listening/chatroom-listening';

export const useStockComments = () => {
    const apiClient = useApiClient();

    const searchMutation = useMutation({
        mutationFn: (data: { stockId: number; text: string; topK?: number }) => {
            if (!apiClient) throw new Error('API client not available');
            return searchStockComments(apiClient, data.stockId, data.text, data.topK);
        }
    });

    const searchV2Mutation = useMutation({
        mutationFn: (filename: string) => {
            if (!apiClient) throw new Error('API client not available');
            return searchStockCommentsV2(apiClient, filename);
        }
    });

    const downloadMutation = useMutation({
        mutationFn: (filename: string) => {
            if (!apiClient) throw new Error('API client not available');
            return downloadStockCommentsCsv(apiClient, filename);
        }
    });

    return {
        searchComments: searchMutation.mutateAsync,
        isSearching: searchMutation.isPending,
        commentsData: searchMutation.data,
        searchCommentsV2: searchV2Mutation.mutateAsync,
        isSearchingV2: searchV2Mutation.isPending,
        downloadCsv: downloadMutation.mutateAsync,
        isDownloading: downloadMutation.isPending,
        resetSearch: searchMutation.reset,
    };
};

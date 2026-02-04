import { useMutation } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import { searchStockComments, getChatDataFile, downloadStockCommentsCsv } from '../../api/chatroom-listening/chatroom-listening';

export const useStockComments = () => {
    const apiClient = useApiClient();

    const searchMutation = useMutation({
        mutationFn: (data: { stockId: number; text: string; topK?: number }) => {
            if (!apiClient) throw new Error('API client not available');
            return searchStockComments(apiClient, data.stockId, data.text, data.topK);
        }
    });

    const getChatDataMutation = useMutation({
        mutationFn: (filename: string) => {
            if (!apiClient) throw new Error('API client not available');
            return getChatDataFile(apiClient, filename);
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
        getChatData: getChatDataMutation.mutateAsync,
        isFetchingChatData: getChatDataMutation.isPending,
        downloadCsv: downloadMutation.mutateAsync,
        isDownloading: downloadMutation.isPending,
        resetSearch: searchMutation.reset,
    };
};

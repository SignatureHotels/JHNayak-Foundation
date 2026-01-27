import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../utils/api-client';
import { StockCopilotChatHistory, PortfolioCopilotChatHistory } from '@ef-workspace/shared-utility';
import { useProfile } from '../auth/useAuth';

const fetchStockChatHistory = async (
    stockId: number,
    username?: string,
    limit?: number,
    offset?: number,
    sessionId?: string
): Promise<StockCopilotChatHistory[]> => {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    if (offset) params.append('offset', offset.toString());
    if (sessionId) params.append('sessionId', sessionId);
    if (username) params.append('username', username);

    const response = await apiClient.get(`/research-copilot/history/${stockId}?${params.toString()}`);
    return response.data;
};

const fetchPortfolioChatHistory = async (
    username?: string,
    limit?: number,
    offset?: number,
    sessionId?: string
): Promise<PortfolioCopilotChatHistory[]> => {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    if (offset) params.append('offset', offset.toString());
    if (sessionId) params.append('sessionId', sessionId);
    if (username) params.append('username', username);

    const response = await apiClient.get(`/research-copilot/history/portfolio/global?${params.toString()}`);
    return response.data;
};

export const useResearchCopilotHistory = (
    mode: 'global' | 'stock',
    stockId?: number,
    limit?: number,
    offset?: number,
    sessionId?: string,
    username?: string
) => {
    const { data: user } = useProfile();
    const activeUsername = username || user?.email;

    const query = useQuery({
        queryKey: ['research-copilot-chat-history', mode, stockId, limit, offset, sessionId, activeUsername],
        queryFn: () => {
            if (mode === 'stock' && stockId) {
                return fetchStockChatHistory(stockId, activeUsername, limit, offset, sessionId);
            } else {
                return fetchPortfolioChatHistory(activeUsername, limit, offset, sessionId);
            }
        },
        enabled: (mode === 'global' || !!stockId) && !!activeUsername,
    });

    return query; // Return entire query object with refetch capability
};

export const useDeleteResearchCopilotSession = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (sessionId: string) => {
            await apiClient.delete(`/research-copilot/history/${sessionId}`);
        },
        onSuccess: () => {
            // Invalidate the history query to refresh the list
            queryClient.invalidateQueries({ queryKey: ['research-copilot-chat-history'] });
        },
        onError: (error) => {
            console.error('Failed to delete chat session:', error);
        }
    });
};

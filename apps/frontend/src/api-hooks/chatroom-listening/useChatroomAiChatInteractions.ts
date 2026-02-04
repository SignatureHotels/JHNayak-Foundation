import { ChatroomAiChatInteractions, PaginatedResponse } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../utils/api-client';

export const useChatroomAiChatInteractions = (
  stockId: number,
  limit?: number,
  offset?: number,
  sessionId?: string,
  username?: string,
  chatbot_mode?: string
) => {
  const query = chatroomListeningQueries.aiChatInteractions(stockId, limit, offset, sessionId, username, chatbot_mode);
  return useApiQuery<PaginatedResponse<ChatroomAiChatInteractions>>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

export const useDeleteChatroomAiChatInteraction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string) => {
      await apiClient.delete(`/chatroom-listening/ai-chat-interactions/${sessionId}`);
    },
    onSuccess: () => {
      // Invalidate the chat interactions query to refresh the list
      queryClient.invalidateQueries({ queryKey: ['chatroom-ai-chat-interactions'] });
    },
    onError: (error) => {
      console.error('Failed to delete chat interaction:', error);
    }
  });
};


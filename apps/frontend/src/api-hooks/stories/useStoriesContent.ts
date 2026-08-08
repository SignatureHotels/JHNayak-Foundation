import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdatePageContentRequest } from '@jhnayak-workspace/shared-utility';
import { getStoriesContent, updateStoriesContent } from '../../api/stories';

export const storiesContentQueryKey = ['stories', 'content'] as const;

export const useStoriesContent = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: storiesContentQueryKey,
    queryFn: getStoriesContent,
    enabled: options?.enabled ?? true,
    retry: false,
  });

export const useUpdateStoriesContent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePageContentRequest) =>
      updateStoriesContent(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(storiesContentQueryKey, data);
      void queryClient.invalidateQueries({ queryKey: storiesContentQueryKey });
    },
  });
};

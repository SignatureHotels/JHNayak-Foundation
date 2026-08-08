import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdatePageContentRequest } from '@jhnayak-workspace/shared-utility';
import { getHomeContent, updateHomeContent } from '../../api/home';

export const homeContentQueryKey = ['home', 'content'] as const;

export const useHomeContent = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: homeContentQueryKey,
    queryFn: getHomeContent,
    enabled: options?.enabled ?? true,
    retry: false,
  });

export const useUpdateHomeContent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePageContentRequest) =>
      updateHomeContent(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(homeContentQueryKey, data);
      void queryClient.invalidateQueries({ queryKey: homeContentQueryKey });
    },
  });
};

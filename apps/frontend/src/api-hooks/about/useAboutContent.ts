import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdatePageContentRequest } from '@jhnayak-workspace/shared-utility';
import { getAboutContent, updateAboutContent } from '../../api/about';

export const aboutContentQueryKey = ['about', 'content'] as const;

export const useAboutContent = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: aboutContentQueryKey,
    queryFn: getAboutContent,
    enabled: options?.enabled ?? true,
    retry: false,
  });

export const useUpdateAboutContent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePageContentRequest) =>
      updateAboutContent(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(aboutContentQueryKey, data);
      void queryClient.invalidateQueries({ queryKey: aboutContentQueryKey });
    },
  });
};

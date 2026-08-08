import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdatePageContentRequest } from '@jhnayak-workspace/shared-utility';
import { getImpactContent, updateImpactContent } from '../../api/impact';

export const impactContentQueryKey = ['impact', 'content'] as const;

export const useImpactContent = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: impactContentQueryKey,
    queryFn: getImpactContent,
    enabled: options?.enabled ?? true,
    retry: false,
  });

export const useUpdateImpactContent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePageContentRequest) =>
      updateImpactContent(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(impactContentQueryKey, data);
      void queryClient.invalidateQueries({ queryKey: impactContentQueryKey });
    },
  });
};

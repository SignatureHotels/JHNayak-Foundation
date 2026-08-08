import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdatePageContentRequest } from '@jhnayak-workspace/shared-utility';
import {
  getGetInvolvedContent,
  updateGetInvolvedContent,
} from '../../api/get-involved';

export const getInvolvedContentQueryKey = ['get-involved', 'content'] as const;

export const useGetInvolvedContent = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: getInvolvedContentQueryKey,
    queryFn: getGetInvolvedContent,
    enabled: options?.enabled ?? true,
    retry: false,
  });

export const useUpdateGetInvolvedContent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePageContentRequest) =>
      updateGetInvolvedContent(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(getInvolvedContentQueryKey, data);
      void queryClient.invalidateQueries({
        queryKey: getInvolvedContentQueryKey,
      });
    },
  });
};

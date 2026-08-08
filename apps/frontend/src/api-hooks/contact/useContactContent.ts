import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdatePageContentRequest } from '@jhnayak-workspace/shared-utility';
import { getContactContent, updateContactContent } from '../../api/contact';

export const contactContentQueryKey = ['contact', 'content'] as const;

export const useContactContent = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: contactContentQueryKey,
    queryFn: getContactContent,
    enabled: options?.enabled ?? true,
    retry: false,
  });

export const useUpdateContactContent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePageContentRequest) =>
      updateContactContent(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(contactContentQueryKey, data);
      void queryClient.invalidateQueries({ queryKey: contactContentQueryKey });
    },
  });
};

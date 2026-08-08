import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdatePageContentRequest } from '@jhnayak-workspace/shared-utility';
import { getProgramsContent, updateProgramsContent } from '../../api/programs';

export const programsContentQueryKey = ['programs', 'content'] as const;

export const useProgramsContent = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: programsContentQueryKey,
    queryFn: getProgramsContent,
    enabled: options?.enabled ?? true,
    retry: false,
  });

export const useUpdateProgramsContent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePageContentRequest) =>
      updateProgramsContent(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(programsContentQueryKey, data);
      void queryClient.invalidateQueries({ queryKey: programsContentQueryKey });
    },
  });
};

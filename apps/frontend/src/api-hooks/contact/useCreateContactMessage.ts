import { useMutation } from '@tanstack/react-query';
import type { CreateContactMessageRequest } from '@jhnayak-workspace/shared-utility';
import { createContactMessage } from '../../api/contact';

export const useCreateContactMessage = () =>
  useMutation({
    mutationFn: (payload: CreateContactMessageRequest) =>
      createContactMessage(payload),
  });

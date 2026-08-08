import { useMutation } from '@tanstack/react-query';
import type { CreateDonationRequest } from '@jhnayak-workspace/shared-utility';
import { createDonation } from '../../api/donations';

export const useCreateDonation = () =>
  useMutation({
    mutationFn: (payload: CreateDonationRequest) => createDonation(payload),
  });

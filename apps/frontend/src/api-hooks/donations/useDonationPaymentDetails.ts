import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdateDonationPaymentDetailsRequest } from '@jhnayak-workspace/shared-utility';
import { getDonationPaymentDetails, updateDonationPaymentDetails } from '../../api/donations';

export const donationPaymentDetailsQueryKey = ['donations', 'payment-details'] as const;
export const useDonationPaymentDetails = (options?: { enabled?: boolean }) => useQuery({ queryKey: donationPaymentDetailsQueryKey, queryFn: getDonationPaymentDetails, retry: false, enabled: options?.enabled ?? true });
export const useUpdateDonationPaymentDetails = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateDonationPaymentDetailsRequest) => updateDonationPaymentDetails(payload),
    onSuccess: (data) => { client.setQueryData(donationPaymentDetailsQueryKey, data); },
  });
};

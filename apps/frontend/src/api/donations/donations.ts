import type {
  CreateDonationRequest,
  DonationResponse,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

export const createDonation = async (payload: CreateDonationRequest) => {
  const response = await apiClient.post<DonationResponse>(
    '/donations',
    payload
  );
  return response.data;
};

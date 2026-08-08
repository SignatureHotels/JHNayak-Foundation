import type {
  CreateDonationRequest,
  DonationResponse,
  DonationPaymentDetails,
  UpdateDonationPaymentDetailsRequest,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

export const createDonation = async (payload: CreateDonationRequest) => {
  const response = await apiClient.post<DonationResponse>(
    '/donations',
    payload
  );
  return response.data;
};

export const getDonationPaymentDetails = async () => {
  const response = await apiClient.get<DonationPaymentDetails>('/donations/payment-details');
  return response.data;
};

export const updateDonationPaymentDetails = async (payload: UpdateDonationPaymentDetailsRequest) => {
  const response = await apiClient.put<DonationPaymentDetails>('/donations/payment-details', payload);
  return response.data;
};

import type {
  ContactMessageResponse,
  CreateContactMessageRequest,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

export const createContactMessage = async (
  payload: CreateContactMessageRequest
) => {
  const response = await apiClient.post<ContactMessageResponse>(
    '/contact/messages',
    payload
  );
  return response.data;
};

import type {
  ContactMessageResponse,
  CreateContactMessageRequest,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';
import type {
  PageContentResponse,
  UpdatePageContentRequest,
} from '@jhnayak-workspace/shared-utility';

const CONTACT_CONTENT_PATH = '/contact/content';

export const getContactContent = async () => {
  const response = await apiClient.get<PageContentResponse>(CONTACT_CONTENT_PATH);
  return response.data;
};

export const updateContactContent = async (
  payload: UpdatePageContentRequest
) => {
  const response = await apiClient.put<PageContentResponse>(
    CONTACT_CONTENT_PATH,
    payload
  );
  return response.data;
};

export const createContactMessage = async (
  payload: CreateContactMessageRequest
) => {
  const response = await apiClient.post<ContactMessageResponse>(
    '/contact/messages',
    payload
  );
  return response.data;
};

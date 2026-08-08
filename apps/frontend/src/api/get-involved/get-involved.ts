import type {
  PageContentResponse,
  UpdatePageContentRequest,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

const GET_INVOLVED_CONTENT_PATH = '/get-involved/content';

export const getGetInvolvedContent = async () => {
  const response = await apiClient.get<PageContentResponse>(
    GET_INVOLVED_CONTENT_PATH
  );
  return response.data;
};

export const updateGetInvolvedContent = async (
  payload: UpdatePageContentRequest
) => {
  const response = await apiClient.put<PageContentResponse>(
    GET_INVOLVED_CONTENT_PATH,
    payload
  );
  return response.data;
};

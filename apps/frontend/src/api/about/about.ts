import type {
  PageContentResponse,
  UpdatePageContentRequest,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

const ABOUT_CONTENT_PATH = '/about/content';

export const getAboutContent = async () => {
  const response = await apiClient.get<PageContentResponse>(ABOUT_CONTENT_PATH);
  return response.data;
};

export const updateAboutContent = async (payload: UpdatePageContentRequest) => {
  const response = await apiClient.put<PageContentResponse>(
    ABOUT_CONTENT_PATH,
    payload
  );
  return response.data;
};

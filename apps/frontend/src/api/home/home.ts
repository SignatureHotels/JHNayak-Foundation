import type {
  PageContentResponse,
  UpdatePageContentRequest,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

const HOME_CONTENT_PATH = '/home/content';

export const getHomeContent = async () => {
  const response = await apiClient.get<PageContentResponse>(HOME_CONTENT_PATH);
  return response.data;
};

export const updateHomeContent = async (payload: UpdatePageContentRequest) => {
  const response = await apiClient.put<PageContentResponse>(
    HOME_CONTENT_PATH,
    payload
  );
  return response.data;
};

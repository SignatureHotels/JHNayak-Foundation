import type {
  PageContentResponse,
  UpdatePageContentRequest,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

const STORIES_CONTENT_PATH = '/stories/content';

export const getStoriesContent = async () => {
  const response = await apiClient.get<PageContentResponse>(
    STORIES_CONTENT_PATH
  );
  return response.data;
};

export const updateStoriesContent = async (
  payload: UpdatePageContentRequest
) => {
  const response = await apiClient.put<PageContentResponse>(
    STORIES_CONTENT_PATH,
    payload
  );
  return response.data;
};

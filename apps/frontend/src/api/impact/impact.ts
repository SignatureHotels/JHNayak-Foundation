import type {
  PageContentResponse,
  UpdatePageContentRequest,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

const IMPACT_CONTENT_PATH = '/impact/content';

export const getImpactContent = async () => {
  const response = await apiClient.get<PageContentResponse>(
    IMPACT_CONTENT_PATH
  );
  return response.data;
};

export const updateImpactContent = async (
  payload: UpdatePageContentRequest
) => {
  const response = await apiClient.put<PageContentResponse>(
    IMPACT_CONTENT_PATH,
    payload
  );
  return response.data;
};

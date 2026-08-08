import type {
  PageContentResponse,
  UpdatePageContentRequest,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

const PROGRAMS_CONTENT_PATH = '/programs/content';

export const getProgramsContent = async () => {
  const response = await apiClient.get<PageContentResponse>(
    PROGRAMS_CONTENT_PATH
  );
  return response.data;
};

export const updateProgramsContent = async (
  payload: UpdatePageContentRequest
) => {
  const response = await apiClient.put<PageContentResponse>(
    PROGRAMS_CONTENT_PATH,
    payload
  );
  return response.data;
};

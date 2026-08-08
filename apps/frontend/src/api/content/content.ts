import type { ContentUploadResponse } from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

export const uploadContentImage = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post<ContentUploadResponse>(
    '/content/upload',
    formData
  );
  return response.data;
};

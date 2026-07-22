import { AxiosInstance } from 'axios';
import type {
  GetUserPreferenceResponse,
  UpdateUserPreferenceResponse,
} from '@ef-workspace/shared-utility';

export const getUserPreferences = async (
  apiClient: AxiosInstance,
  pageKey: string
): Promise<GetUserPreferenceResponse> => {
  const response = await apiClient.get<GetUserPreferenceResponse>(
    `/user-preferences/${pageKey}`
  );
  return response.data;
};

export const updateUserPreferences = async (
  apiClient: AxiosInstance,
  pageKey: string,
  preferences: Record<string, unknown>
): Promise<UpdateUserPreferenceResponse> => {
  const response = await apiClient.put<UpdateUserPreferenceResponse>(
    `/user-preferences/${pageKey}`,
    {
      preferences,
    }
  );
  return response.data;
};

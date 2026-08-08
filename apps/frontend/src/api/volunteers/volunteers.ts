import type {
  CreateVolunteerApplicationRequest,
  VolunteerApplicationResponse,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

export const createVolunteerApplication = async (
  payload: CreateVolunteerApplicationRequest
) => {
  const response = await apiClient.post<VolunteerApplicationResponse>(
    '/volunteers/applications',
    payload
  );
  return response.data;
};

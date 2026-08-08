import { useMutation } from '@tanstack/react-query';
import type { CreateVolunteerApplicationRequest } from '@jhnayak-workspace/shared-utility';
import { createVolunteerApplication } from '../../api/volunteers';

export const useCreateVolunteerApplication = () =>
  useMutation({
    mutationFn: (payload: CreateVolunteerApplicationRequest) =>
      createVolunteerApplication(payload),
  });

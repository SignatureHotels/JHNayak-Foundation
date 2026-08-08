import { useMutation } from '@tanstack/react-query';
import type { CreateFundraiserCampaignRequest } from '@jhnayak-workspace/shared-utility';
import { createFundraiserCampaign } from '../../api/fundraisers';

export const useCreateFundraiserCampaign = () =>
  useMutation({
    mutationFn: (payload: CreateFundraiserCampaignRequest) =>
      createFundraiserCampaign(payload),
  });

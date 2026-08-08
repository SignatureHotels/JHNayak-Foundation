import type {
  CreateFundraiserCampaignRequest,
  FundraiserCampaignResponse,
} from '@jhnayak-workspace/shared-utility';
import apiClient from '../../utils/api-client';

export const createFundraiserCampaign = async (
  payload: CreateFundraiserCampaignRequest
) => {
  const response = await apiClient.post<FundraiserCampaignResponse>(
    '/fundraisers/campaigns',
    payload
  );
  return response.data;
};

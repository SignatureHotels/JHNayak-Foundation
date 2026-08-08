import type { CreateFundraiserCampaignRequest } from '@jhnayak-workspace/shared-utility';

export class CreateFundraiserCampaignDto
  implements CreateFundraiserCampaignRequest
{
  campaignTitle!: string;
  goalAmount!: number;
  targetDate!: string;
  description!: string;
  imageName?: string;
}

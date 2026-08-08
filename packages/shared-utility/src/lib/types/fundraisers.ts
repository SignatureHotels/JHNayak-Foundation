export type CreateFundraiserCampaignRequest = {
  campaignTitle: string;
  goalAmount: number;
  targetDate: string;
  description: string;
  imageName?: string;
};

export type FundraiserCampaignResponse = {
  id: number;
  status: 'launched';
  message: string;
};

import apiClient from '../../utils/api-client';

export type NewsletterSubscribeResponse = {
  success: boolean;
  message: string;
};

export type SendNewsletterCampaignRequest = {
  contentType: 'story' | 'program';
  itemId?: string;
  subject?: string;
};

export type SendNewsletterCampaignResponse = {
  success: boolean;
  campaignId: number;
  recipientCount: number;
  message: string;
};

export const subscribeNewsletter = async (email: string) => {
  const response = await apiClient.post<NewsletterSubscribeResponse>(
    '/newsletter/subscribe',
    { email }
  );
  return response.data;
};

export const sendNewsletterCampaign = async (
  payload: SendNewsletterCampaignRequest
) => {
  const response = await apiClient.post<SendNewsletterCampaignResponse>(
    '/newsletter/campaigns/send',
    payload
  );
  return response.data;
};

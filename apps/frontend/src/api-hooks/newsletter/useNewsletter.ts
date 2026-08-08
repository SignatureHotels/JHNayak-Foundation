import { useMutation } from '@tanstack/react-query';
import {
  sendNewsletterCampaign,
  subscribeNewsletter,
  type SendNewsletterCampaignRequest,
} from '../../api/newsletter';

export const useSubscribeNewsletter = () =>
  useMutation({
    mutationFn: (email: string) => subscribeNewsletter(email),
  });

export const useSendNewsletterCampaign = () =>
  useMutation({
    mutationFn: (payload: SendNewsletterCampaignRequest) =>
      sendNewsletterCampaign(payload),
  });

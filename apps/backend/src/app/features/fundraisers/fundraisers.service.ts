import { BadRequestException, Injectable } from '@nestjs/common';
import type {
  CreateFundraiserCampaignRequest,
  FundraiserCampaignResponse,
} from '@jhnayak-workspace/shared-utility';
import { QueryEngine } from '../../common/query-engine';

type FundraiserInsertRow = {
  id: number;
};

@Injectable()
export class FundraisersService {
  constructor(private readonly queryEngine: QueryEngine) {}

  async createCampaign(
    payload: CreateFundraiserCampaignRequest
  ): Promise<FundraiserCampaignResponse> {
    const campaign = this.normalizeCampaign(payload);

    const result = await this.queryEngine.executeSql`
      INSERT INTO public.fundraiser_campaigns (
        campaign_title,
        goal_amount,
        target_date,
        description,
        image_name
      )
      VALUES (
        ${campaign.campaignTitle},
        ${campaign.goalAmount},
        ${campaign.targetDate}::date,
        ${campaign.description},
        ${campaign.imageName ?? null}
      )
      RETURNING id
    `;

    const row = result.rows[0] as FundraiserInsertRow;

    return {
      id: row.id,
      status: 'launched',
      message:
        'Campaign request received. Our support team will help you prepare it for launch.',
    };
  }

  private normalizeCampaign(
    payload: CreateFundraiserCampaignRequest
  ): CreateFundraiserCampaignRequest {
    const campaignTitle = payload.campaignTitle?.trim();
    const goalAmount = Number(payload.goalAmount);
    const targetDate = payload.targetDate?.trim();
    const description = payload.description?.trim();
    const imageName = payload.imageName?.trim();

    if (!campaignTitle) {
      throw new BadRequestException('Campaign title is required.');
    }

    if (!Number.isInteger(goalAmount) || goalAmount <= 0) {
      throw new BadRequestException('Enter a valid campaign goal amount.');
    }

    if (!targetDate || Number.isNaN(Date.parse(targetDate))) {
      throw new BadRequestException('Enter a valid target date.');
    }

    if (!description || description.length < 20) {
      throw new BadRequestException(
        'Add a campaign story of at least 20 characters.'
      );
    }

    return {
      campaignTitle,
      goalAmount,
      targetDate,
      description,
      imageName,
    };
  }
}

import { Body, Controller, Post } from '@nestjs/common';
import { CreateFundraiserCampaignDto } from './dto/create-fundraiser-campaign.dto';
import { FundraisersService } from './fundraisers.service';

@Controller('fundraisers')
export class FundraisersController {
  constructor(private readonly fundraisersService: FundraisersService) {}

  @Post('campaigns')
  createCampaign(@Body() body: CreateFundraiserCampaignDto) {
    return this.fundraisersService.createCampaign(body);
  }
}

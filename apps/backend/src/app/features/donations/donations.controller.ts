import { Body, Controller, Post } from '@nestjs/common';
import { CreateDonationDto } from './dto/create-donation.dto';
import { DonationsService } from './donations.service';

@Controller('donations')
export class DonationsController {
  constructor(private readonly donationsService: DonationsService) {}

  @Post()
  createDonation(@Body() body: CreateDonationDto) {
    return this.donationsService.createDonation(body);
  }
}

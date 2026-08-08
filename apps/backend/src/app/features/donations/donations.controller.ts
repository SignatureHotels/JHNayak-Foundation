import { Body, Controller, Get, Post, Put } from '@nestjs/common';
import { CreateDonationDto } from './dto/create-donation.dto';
import { DonationsService } from './donations.service';
import { UpdateDonationPaymentDetailsDto } from './dto/update-donation-payment-details.dto';

@Controller('donations')
export class DonationsController {
  constructor(private readonly donationsService: DonationsService) {}

  @Post()
  createDonation(@Body() body: CreateDonationDto) {
    return this.donationsService.createDonation(body);
  }

  @Get('payment-details')
  getPaymentDetails() {
    return this.donationsService.getPaymentDetails();
  }

  @Put('payment-details')
  updatePaymentDetails(@Body() body: UpdateDonationPaymentDetailsDto) {
    return this.donationsService.updatePaymentDetails(body);
  }
}

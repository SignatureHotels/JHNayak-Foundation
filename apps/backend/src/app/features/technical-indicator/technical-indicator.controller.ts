import { Controller, Get, Query } from '@nestjs/common';
import {
  TechnicalIndicatorPriceHigh,
  TechnicalIndicatorProfile,
  TechnicalIndicatorService,
} from './technical-indicator.service';

@Controller('technical-indicator')
export class TechnicalIndicatorController {
  constructor(
    private readonly technicalIndicatorService: TechnicalIndicatorService
  ) {}

  @Get('profile')
  async getProfile(
    @Query('symbol') symbol = ''
  ): Promise<TechnicalIndicatorProfile | null> {
    return this.technicalIndicatorService.getProfile(symbol);
  }

  @Get('price-high-24h')
  async getPriceHigh24h(
    @Query('stockId') stockId = ''
  ): Promise<TechnicalIndicatorPriceHigh> {
    return this.technicalIndicatorService.getPriceHigh24h(Number(stockId));
  }
}

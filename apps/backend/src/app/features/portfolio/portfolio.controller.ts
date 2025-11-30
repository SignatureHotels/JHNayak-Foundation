import { Controller, Get, Param } from '@nestjs/common';
import { PortfolioService } from './portfolio.service';
import {
  PortfolioSectorWiseStocksAllocation,
  PortfolioStocksMarketNews,
} from '@ef-workspace/shared-utility';

@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Get('news/:portfolioId')
  async getPortfolioNews(
    @Param('portfolioId') portfolioId: number
  ): Promise<PortfolioStocksMarketNews[]> {
    return this.portfolioService.getPortfolioNews(portfolioId);
  }

  @Get('sector-wise-allocation/:portfolioId')
  async getSectorWisePortfolioStocksAllocation(
    @Param('portfolioId') portfolioId: number
  ): Promise<PortfolioSectorWiseStocksAllocation[]> {
    return this.portfolioService.getSectorWisePortfolioStocksAllocation(
      portfolioId
    );
  }
}

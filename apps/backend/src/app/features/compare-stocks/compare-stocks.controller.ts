import { Body, Controller, Post } from '@nestjs/common';
import { CompareStocksService } from './compare-stocks.service';
import type {
  CompareStocksRequest,
  CompareStocksResponse,
} from './compare-stocks.types';

@Controller('compare-stocks')
export class CompareStocksController {
  constructor(private readonly compareStocksService: CompareStocksService) {}

  @Post('compare')
  async compareStocks(
    @Body() request: CompareStocksRequest
  ): Promise<CompareStocksResponse> {
    return this.compareStocksService.compareStocks(request);
  }
}

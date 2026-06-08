import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type {
  CompareStocksRequest,
  CompareStocksResponse,
} from './compare-stocks.types';

@Injectable()
export class CompareStocksService {
  private readonly compareStocksUrl: string;

  constructor(private readonly httpService: HttpService) {
    this.compareStocksUrl = process.env.COMPARE_STOCKS_URL || '';

    if (!this.compareStocksUrl) {
      console.warn('COMPARE_STOCKS_URL is not defined in the environment variables');
    }
  }

  async compareStocks(
    request: CompareStocksRequest
  ): Promise<CompareStocksResponse> {
    const tickers = Array.from(
      new Set(
        (request.tickers || [])
          .map((ticker) => ticker.trim())
          .filter(Boolean)
      )
    );

    if (tickers.length < 2) {
      throw new BadRequestException('At least two tickers are required');
    }

    if (!this.compareStocksUrl) {
      throw new InternalServerErrorException('Compare stocks URL is not configured');
    }

    try {
      const response = await firstValueFrom(
        this.httpService.post<CompareStocksResponse>(
          this.compareStocksUrl,
          { tickers },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        )
      );

      return response.data;
    } catch (error) {
      throw new InternalServerErrorException('Failed to compare stocks');
    }
  }
}

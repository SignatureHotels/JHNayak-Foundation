import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type {
  CompareStocksRequest,
  CompareStocksResponse,
} from './compare-stocks.types';

@Injectable()
export class CompareStocksService {
  private readonly logger = new Logger(CompareStocksService.name);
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
    } catch (error: any) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      this.logger.warn(
        `Compare stocks upstream failed for tickers ${tickers.join(', ')}${
          status ? ` with status ${status}` : ''
        }: ${typeof data === 'string' ? data : JSON.stringify(data || {})}`
      );
      throw new ServiceUnavailableException(
        'Comparison unavailable for this pair at the moment'
      );
    }
  }
}

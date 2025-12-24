
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type {
    EarningsProjectionRequest,
    EarningsProjectionResponse,
    CashFlowProjectionRequest,
    CashFlowProjectionResponse,
} from '@ef-workspace/shared-utility';

@Injectable()
export class ValuationService {
    private readonly baseUrl: string;
    private marketCapCache = new Map<string, { value: number; timestamp: number }>();

    constructor(private readonly httpService: HttpService) {
        this.baseUrl = process.env.FMP_BASE_URL || 'https://nonsatiable-elias-unornamental.ngrok-free.dev/api';
    }

    async getEarningsProjection(
        data: EarningsProjectionRequest
    ): Promise<EarningsProjectionResponse> {
        try {
            const [projectionResponse, marketCap] = await Promise.all([
                firstValueFrom(
                    this.httpService.post(`${this.baseUrl}/earnings-projection`, data)
                ),
                this.fetchMarketCap(data.ticker),
            ]);
            const result = projectionResponse.data;
            if (result.metadata) {
                result.metadata.market_cap = marketCap;
            }
            return result;
        } catch (error) {
            console.error('Error fetching earnings projection:', error);
            throw new InternalServerErrorException('Failed to fetch earnings projection');
        }
    }

    async getCashFlowProjection(
        data: CashFlowProjectionRequest
    ): Promise<CashFlowProjectionResponse> {
        try {
            const [projectionResponse, marketCap] = await Promise.all([
                firstValueFrom(
                    this.httpService.post(`${this.baseUrl}/cashflow-projection`, data)
                ),
                this.fetchMarketCap(data.ticker),
            ]);
            const result = projectionResponse.data;
            if (result.metadata) {
                result.metadata.market_cap = marketCap;
            }
            return result;
        } catch (error) {
            console.error('Error fetching cashflow projection:', error);
            throw new InternalServerErrorException('Failed to fetch cashflow projection');
        }
    }

    private async fetchMarketCap(ticker: string): Promise<number | undefined> {
        // Check Cache (5 min TTL)
        const cached = this.marketCapCache.get(ticker);
        const now = Date.now();
        if (cached && now - cached.timestamp < 5 * 60 * 1000) {
            console.log(
                `[ValuationService] Returning cached marketCap for ${ticker}: ${cached.value}`
            );
            return cached.value;
        }

        try {
            const url = `https://financialmodelingprep.com/stable/profile?symbol=${ticker}&apikey=iyeAw4PFbtHWXtRCJ8mv6fAJ11RmNPoO`;
            console.log(`[ValuationService] Fetching Market Cap from: ${url}`);
            const response = await firstValueFrom(this.httpService.get(url));

            if (
                response.data &&
                Array.isArray(response.data) &&
                response.data.length > 0
            ) {
                const mktCap = response.data[0].marketCap;
                console.log(
                    `[ValuationService] Successfully fetched marketCap: ${mktCap}`
                );
                // Set Cache
                this.marketCapCache.set(ticker, { value: mktCap, timestamp: now });
                return mktCap;
            }
            console.warn(`[ValuationService] Empty or invalid response for market cap`);
            return undefined;
        } catch (error) {
            console.warn(`Failed to fetch market cap for ${ticker}:`, error);
            return undefined;
        }
    }

    // Placeholder for Projection Table
    async getProjectionTable(data: any): Promise<any> {
        console.log('[ValuationService] getProjectionTable payload:', JSON.stringify(data));
        try {
            const [projectionResponse, marketCap] = await Promise.all([
                firstValueFrom(
                    this.httpService.post(`${this.baseUrl}/projection-table`, data)
                ),
                this.fetchMarketCap(data.ticker),
            ]);

            const result = projectionResponse.data;
            if (result.meta) {
                result.meta.market_cap = marketCap;
            }
            return result;
        } catch (error) {
            console.error('Error fetching projection table:', error);
            throw new InternalServerErrorException('Failed to fetch projection table');
        }
    }
}

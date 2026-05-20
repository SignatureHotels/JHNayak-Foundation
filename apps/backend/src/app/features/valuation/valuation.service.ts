
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type {
    EarningsProjectionRequest,
    EarningsProjectionResponse,
    CashFlowProjectionRequest,
    CashFlowProjectionResponse,
    ProjectionTableRequest,
    ProjectionTableResponse,
} from '@ef-workspace/shared-utility';

@Injectable()
export class ValuationService {
    private readonly baseUrl: string;
    private marketCapCache = new Map<string, { value: number; timestamp: number }>();

    constructor(private readonly httpService: HttpService) {
        this.baseUrl = process.env.VALUATION_PAGE_URL || '';
        
        if (!this.baseUrl) {
            console.warn('VALUATION_PAGE_URL is not defined in the environment variables');
        }
    }

    async getEarningsProjection(
        data: EarningsProjectionRequest
    ): Promise<EarningsProjectionResponse> {
        try {
            // New Lambda expects /api/ path
            const path = this.baseUrl.includes('lambda-url') ? '/api/earnings-projection' : '/valuation/earnings-projection';
            
            const [projectionResponse, marketCap] = await Promise.all([
                firstValueFrom(
                    this.httpService.post(`${this.baseUrl}${path}`, data)
                ),
                this.fetchMarketCap(data.ticker),
            ]);
            const result = projectionResponse.data;
            if (result.metadata && !result.metadata.market_cap) {
                result.metadata.market_cap = marketCap;
            }
            return result;
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch earnings projection');
        }
    }

    async getCashFlowProjection(
        data: CashFlowProjectionRequest
    ): Promise<CashFlowProjectionResponse> {
        try {
            // New Lambda expects /api/ path
            const path = this.baseUrl.includes('lambda-url') ? '/api/cashflow-projection' : '/valuation/cashflow-projection';

            const [projectionResponse, marketCap] = await Promise.all([
                firstValueFrom(
                    this.httpService.post(`${this.baseUrl}${path}`, data)
                ),
                this.fetchMarketCap(data.ticker),
            ]);
            const result = projectionResponse.data;
            if (result.metadata && !result.metadata.market_cap) {
                result.metadata.market_cap = marketCap;
            }
            return result;
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch cashflow projection');
        }
    }

    private async fetchMarketCap(ticker: string): Promise<number | undefined> {
        // Check Cache (5 min TTL)
        const cached = this.marketCapCache.get(ticker);
        const now = Date.now();
        if (cached && now - cached.timestamp < 5 * 60 * 1000) {
            return cached.value;
        }

        try {
            const baseUrl = process.env.VALUATION_MARKET_CAP_URL || '';
            const apiKey = process.env.VALUATION_MARKET_CAP_API || '';
            const url = `${baseUrl}=${ticker}&apikey=${apiKey}`;
            const response = await firstValueFrom(this.httpService.get(url));

            if (
                response.data &&
                Array.isArray(response.data) &&
                response.data.length > 0
            ) {
                const mktCap = response.data[0].marketCap;
                // Set Cache
                this.marketCapCache.set(ticker, { value: mktCap, timestamp: now });
                return mktCap;
            }
            return undefined;
        } catch (error) {
            return undefined;
        }
    }

    async getProjectionTable(
        data: ProjectionTableRequest
    ): Promise<ProjectionTableResponse> {
        try {
            // New Lambda expects /api/ path
            const path = this.baseUrl.includes('lambda-url') ? '/api/projection-table' : '/valuation/projection-table';

            const [projectionResponse, marketCap] = await Promise.all([
                firstValueFrom(
                    this.httpService.post(`${this.baseUrl}${path}`, data)
                ),
                this.fetchMarketCap(data.ticker),
            ]);

            const result = projectionResponse.data;
            if (result.meta && !result.meta.market_cap) {
                result.meta.market_cap = marketCap;
            }
            return result;
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch projection table');
        }
    }
}

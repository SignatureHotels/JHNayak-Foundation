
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

    constructor(private readonly httpService: HttpService) {
        this.baseUrl = process.env.FMP_BASE_URL || 'https://nonsatiable-elias-unornamental.ngrok-free.dev/api';
    }

    async getEarningsProjection(
        data: EarningsProjectionRequest
    ): Promise<EarningsProjectionResponse> {
        try {
            const response = await firstValueFrom(
                this.httpService.post(`${this.baseUrl}/earnings-projection`, data)
            );
            return response.data;
        } catch (error) {
            console.error('Error fetching earnings projection:', error);
            throw new InternalServerErrorException('Failed to fetch earnings projection');
        }
    }

    async getCashFlowProjection(
        data: CashFlowProjectionRequest
    ): Promise<CashFlowProjectionResponse> {
        try {
            const response = await firstValueFrom(
                this.httpService.post(`${this.baseUrl}/cashflow-projection`, data)
            );
            return response.data;
        } catch (error) {
            console.error('Error fetching cashflow projection:', error);
            throw new InternalServerErrorException('Failed to fetch cashflow projection');
        }
    }

    // Placeholder for Projection Table
    async getProjectionTable(data: any): Promise<any> {
        try {
            const response = await firstValueFrom(
                this.httpService.post(`${this.baseUrl}/projection-table`, data)
            );
            return response.data;
        } catch (error) {
            console.error('Error fetching projection table:', error);
            throw new InternalServerErrorException('Failed to fetch projection table');
        }
    }
}

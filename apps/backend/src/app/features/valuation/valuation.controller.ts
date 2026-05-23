
import { Body, Controller, Post } from '@nestjs/common';
import { ValuationService } from './valuation.service';
import * as sharedUtility from '@ef-workspace/shared-utility';

@Controller('valuation')
export class ValuationController {
    constructor(private readonly valuationService: ValuationService) { }

    @Post('earnings-projection')
    async getEarningsProjection(
        @Body() data: sharedUtility.EarningsProjectionRequest
    ): Promise<sharedUtility.EarningsProjectionResponse> {
        return this.valuationService.getEarningsProjection(data);
    }

    @Post('cashflow-projection')
    async getCashFlowProjection(
        @Body() data: sharedUtility.CashFlowProjectionRequest
    ): Promise<sharedUtility.CashFlowProjectionResponse> {
        return this.valuationService.getCashFlowProjection(data);
    }

    @Post('projection-table')
    async getProjectionTable(
        @Body() data: sharedUtility.ProjectionTableRequest
    ): Promise<sharedUtility.ProjectionTableResponse> {
        return this.valuationService.getProjectionTable(data);
    }
}

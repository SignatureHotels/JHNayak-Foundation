
import apiClient from '../../utils/api-client';

import {
    EarningsProjectionRequest,
    EarningsProjectionResponse,
    CashFlowProjectionRequest,
    CashFlowProjectionResponse,
} from '@ef-workspace/shared-utility';

export const valuationApi = {
    getEarningsProjection: (data: EarningsProjectionRequest) =>
        api.post<EarningsProjectionResponse>('/valuation/earnings-projection', data),

    getCashFlowProjection: (data: CashFlowProjectionRequest) =>
        api.post<CashFlowProjectionResponse>('/valuation/cashflow-projection', data),

    getProjectionTable: (data: any) =>
        api.post('/valuation/projection-table', data),
};

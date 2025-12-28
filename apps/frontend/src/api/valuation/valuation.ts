
import apiClient from '../../utils/api-client';

import {
    EarningsProjectionRequest,
    EarningsProjectionResponse,
    CashFlowProjectionRequest,
    CashFlowProjectionResponse,
} from '@ef-workspace/shared-utility';

export const valuationApi = {
    getEarningsProjection: (data: EarningsProjectionRequest) =>
        apiClient.post<EarningsProjectionResponse>('/valuation/earnings-projection', data),

    getCashFlowProjection: (data: CashFlowProjectionRequest) =>
        apiClient.post<CashFlowProjectionResponse>('/valuation/cashflow-projection', data),

    getProjectionTable: (data: any) =>
        apiClient.post('/valuation/projection-table', data),
};

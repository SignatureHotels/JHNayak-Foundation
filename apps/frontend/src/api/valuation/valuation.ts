
import apiClient from '../../utils/api-client';

import {
    EarningsProjectionRequest,
    EarningsProjectionResponse,
    CashFlowProjectionRequest,
    CashFlowProjectionResponse,
} from '@ef-workspace/shared-utility';

export const valuationApi = {
    getEarningsProjection: (data: EarningsProjectionRequest) =>
        apiClient.post<EarningsProjectionResponse>('/api/valuation/earnings-projection', data),

    getCashFlowProjection: (data: CashFlowProjectionRequest) =>
        apiClient.post<CashFlowProjectionResponse>('/api/valuation/cashflow-projection', data),

    getProjectionTable: (data: any) =>
        apiClient.post('/api/valuation/projection-table', data),
};

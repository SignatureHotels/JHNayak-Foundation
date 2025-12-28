
import { useApiQuery } from '../../hooks/useApiQuery';
import {
    EarningsProjectionRequest,
    EarningsProjectionResponse,
    CashFlowProjectionRequest,
    CashFlowProjectionResponse,
    ProjectionTableRequest,
    ProjectionTableResponse,
} from '@ef-workspace/shared-utility';

export const useEarningsProjection = (params: EarningsProjectionRequest | null) => {
    return useApiQuery<EarningsProjectionResponse, Error>(
        ['valuation', 'earnings', params],
        (apiClient) =>
            apiClient
                .post<EarningsProjectionResponse>('/api/valuation/earnings-projection', params)
                .then((res) => res.data),
        false,
        {
            enabled: !!params && !!params.ticker,
            staleTime: 60000,
        }
    );
};

export const useCashFlowProjection = (params: CashFlowProjectionRequest | null) => {
    return useApiQuery<CashFlowProjectionResponse, Error>(
        ['valuation', 'cashflow', params],
        (apiClient) =>
            apiClient
                .post<CashFlowProjectionResponse>('/api/valuation/cashflow-projection', params)
                .then((res) => res.data),
        false,
        {
            enabled: !!params && !!params.ticker,
            staleTime: 60000,
        }
    );
};

export const useProjectionTable = (params: ProjectionTableRequest | null) => {
    return useApiQuery<ProjectionTableResponse, Error>(
        ['valuation', 'table', params],
        (apiClient) =>
            apiClient
                .post<ProjectionTableResponse>('/api/valuation/projection-table', params)
                .then((res) => res.data),
        false,
        {
            enabled: !!params && !!params.ticker,
        }
    );
};

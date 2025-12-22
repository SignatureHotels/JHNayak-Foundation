import { ProjectionTableRequest } from '@ef-workspace/shared-utility';

export const defaultProjectionTableRequest: ProjectionTableRequest = {
    stock_id: 4, // Needs to be dynamic
    ticker: '', // Needs to be dynamic
    scenarios: {
        bear_case: {
            rev_growth: [0.10, 0.08, 0.07, 0.06],
            ni_growth: [0.12, 0.10, 0.08, 0.06],
            pe_low: [16, 18, 19, 20, 22],
            pe_high: [26, 28, 30, 32, 34]
        },
        base_case: {
            rev_growth: [0.18, 0.16, 0.15, 0.13],
            ni_growth: [0.22, 0.20, 0.18, 0.16],
            pe_low: [22, 24, 25, 26, 28],
            pe_high: [34, 36, 38, 40, 42]
        },
        bull_case: {
            rev_growth: [0.25, 0.22, 0.20, 0.18],
            ni_growth: [0.30, 0.27, 0.24, 0.22],
            pe_low: [28, 30, 32, 34, 36],
            pe_high: [42, 45, 48, 50, 53]
        }
    }
};

import { ProjectionTableRequest } from '@ef-workspace/shared-utility';
import { AssumptionsData } from './types';
import { COMPONENT_LABELS } from './constants';

export const defaultEarningsAssumptions: AssumptionsData = {
    readOnlyMetrics: [
        {
            label: COMPONENT_LABELS.EPS_TTM,
            value: '-',
        },
        {
            label: COMPONENT_LABELS.CURRENT_EARNINGS_PE_TTM,
            value: '-',
        },
        {
            label: COMPONENT_LABELS.EPS_GROWTH,
            value: '-',
        },
    ],
    assumptions: [
        {
            label: COMPONENT_LABELS.EPS_TTM,
            value: '', // Will be populated by API
            type: 'currency',
            isReadOnly: true,
        },
        {
            label: COMPONENT_LABELS.EPS_GROWTH_RATE,
            description:
                "Your assumption of the company's expected yearly EPS growth rate as a percentage (i.e., 10 for 10% per year)",
            value: '12',
            type: 'percentage',
            showValidation: true,
            placeholder: 'enter values between 0 to 1 only',
        },
        {
            label: COMPONENT_LABELS.APPROPRIATE_EPS_MULTIPLE,
            subLabel: COMPONENT_LABELS.USE_FCF_MULTIPLE,
            description: 'The PE ratio you consider appropriate for the stock to trade at.',
            value: '22',
            type: 'number',
            showValidation: true,
        },
        {
            label: COMPONENT_LABELS.DESIRED_RETURN,
            value: '20',
            type: 'percentage',
            showValidation: true,
        },
    ],
};

export const defaultCashFlowAssumptions: AssumptionsData = {
    readOnlyMetrics: [
        {
            label: 'FCF/Shares (TTM)',
            value: '-',
        },
        {
            label: 'Current Cash Flow',
            value: '-',
        },
        {
            label: 'FCF/Shares Growth Rate',
            value: '-',
        },
    ],
    assumptions: [
        {
            label: 'FCF/Shares (TTM)',
            value: '',
            type: 'currency',
            isReadOnly: true,
        },
        {
            label: 'FCF/Shares Growth Rate',
            description:
                "Expected annual growth rate of free cash flow, expressed as a percentage.",
            value: '16',
            type: 'percentage',
            showValidation: true,
            placeholder: 'enter values between 0 to 1 only',
        },
        {
            label: 'FCF Yield (TTM)',
            subLabel: 'Use FCF Multiple',
            description: 'The free cash flow yield you consider appropriate for the stock to trade at.',
            value: '30',
            type: 'percentage',
            showValidation: true,
        },
        {
            label: 'Desired Return',
            value: '20',
            type: 'percentage',
            showValidation: true,
        },
    ],
};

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

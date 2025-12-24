import { AssumptionsData } from '../utils/types';
import { COMPONENT_LABELS } from '../utils/constants';

export const earningsData: AssumptionsData = {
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
      value: '0.12',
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
      value: '0.4',
      type: 'percentage',
      showValidation: true,
    },
  ],
};

export const cashFlowData: AssumptionsData = {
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
      label: 'Current Cash Flow',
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
      value: '0.16',
      type: 'percentage',
      showValidation: true,
      placeholder: 'enter values between 0 to 1 only',
    },
    {
      label: 'FCF Yield (TTM)',
      subLabel: 'Use FCF Multiple',
      description: 'The free cash flow yield you consider appropriate for the stock to trade at.',
      value: '0.035',
      type: 'percentage',
      showValidation: true,
    },
    {
      label: 'Desired Return',
      value: '0.16',
      type: 'percentage',
      showValidation: true,
    },
  ],
};


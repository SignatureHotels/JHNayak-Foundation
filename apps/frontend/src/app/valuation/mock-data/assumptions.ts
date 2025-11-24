import { AssumptionsData } from '../utils/types';
import { COMPONENT_LABELS } from '../utils/constants';

export const assumptionsData: AssumptionsData = {
  readOnlyMetrics: [
    {
      label: COMPONENT_LABELS.EPS_TTM,
      value: '$1.97',
    },
    {
      label: COMPONENT_LABELS.CURRENT_EARNINGS_PE_TTM,
      value: '96.44',
    },
    {
      label: COMPONENT_LABELS.EPS_GROWTH,
      value: '22%',
    },
  ],
  assumptions: [
    {
      label: COMPONENT_LABELS.EPS_TTM,
      value: '2.49',
      type: 'currency',
    },
    {
      label: COMPONENT_LABELS.EPS_GROWTH_RATE,
      description:
        "Your assumption of the company's expected yearly EPS growth rate as a percentage (i.e., 10 for 10% per year)",
      value: '3',
      type: 'percentage',
      showValidation: true,
    },
    {
      label: COMPONENT_LABELS.APPROPRIATE_EPS_MULTIPLE,
      subLabel: COMPONENT_LABELS.USE_FCF_MULTIPLE,
      description: 'The PE ratio you consider appropriate for the stock to trade at.',
      value: '50',
      type: 'percentage',
      showValidation: true,
    },
    {
      label: COMPONENT_LABELS.DESIRED_RETURN,
      value: '30',
      type: 'percentage',
      showValidation: true,
    },
  ],
};


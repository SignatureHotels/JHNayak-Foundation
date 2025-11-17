import { AssumptionsData } from '../utils/types';
import { ComponentLabels } from '../utils/constants';

export const assumptionsData: AssumptionsData = {
  readOnlyMetrics: [
    {
      label: ComponentLabels.EPS_TTM,
      value: '$1.97',
    },
    {
      label: ComponentLabels.CURRENT_EARNINGS_PE_TTM,
      value: '96.44',
    },
    {
      label: ComponentLabels.EPS_GROWTH,
      value: '22%',
    },
  ],
  assumptions: [
    {
      label: ComponentLabels.EPS_TTM,
      value: '2.49',
      type: 'currency',
    },
    {
      label: ComponentLabels.EPS_GROWTH_RATE,
      description:
        "Your assumption of the company's expected yearly EPS growth rate as a percentage (i.e., 10 for 10% per year)",
      value: '3',
      type: 'percentage',
      showValidation: true,
    },
    {
      label: ComponentLabels.APPROPRIATE_EPS_MULTIPLE,
      subLabel: ComponentLabels.USE_FCF_MULTIPLE,
      description: 'The PE ratio you consider appropriate for the stock to trade at.',
      value: '50',
      type: 'percentage',
      showValidation: true,
    },
    {
      label: ComponentLabels.DESIRED_RETURN,
      value: '30',
      type: 'percentage',
      showValidation: true,
    },
  ],
};


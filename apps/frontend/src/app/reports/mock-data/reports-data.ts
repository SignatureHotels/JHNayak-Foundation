// mock-data/reports-data.ts
import { ReportsData } from '../utils/types';
import { COMPONENT_LABELS, COMPONENT_COLORS } from '../utils/constants';

export const reportsData: ReportsData = {
  company: {
    name: COMPONENT_LABELS.MICROPORT,
    stockPrice: 'HKD 160',
  },
  categories: [
    {
      id: 'quarterly',
      label: COMPONENT_LABELS.QUARTERLY,
      iconInitials: 'Q',
      iconColor: COMPONENT_COLORS.ICON_ORANGE,
      subItems: [],
    },
    {
      id: 'monthly',
      label: COMPONENT_LABELS.MONTHLY,
      iconInitials: 'M',
      iconColor: COMPONENT_COLORS.ICON_PINK,
      subItems: [],
    },
    {
      id: 'weekly',
      label: COMPONENT_LABELS.WEEKLY,
      iconInitials: 'W',
      iconColor: COMPONENT_COLORS.ICON_PURPLE,
      subItems: [],
    },
  ],
};


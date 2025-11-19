// mock-data/reports-data.ts
import { ReportsData } from '../utils/types';
import { ComponentLabels, ComponentColors } from '../utils/constants';

export const reportsData: ReportsData = {
  company: {
    name: ComponentLabels.MICROPORT,
    stockPrice: 'HKD 160',
  },
  categories: [
    {
      id: 'annual-report',
      label: ComponentLabels.ANNUAL_REPORT,
      iconInitials: 'AR',
      iconColor: ComponentColors.ACTIVE_BORDER,
      subItems: [
        {
          id: 'annual-report-2024',
          label: '2024 Annual Report',
        },
        {
          id: 'annual-report-2023',
          label: '2023 Annual Report',
        },
      ],
    },
    {
      id: 'quarterly',
      label: ComponentLabels.QUARTERLY,
      iconInitials: 'MD',
      iconColor: ComponentColors.ICON_ORANGE,
      isExpanded: true,
      subItems: [
        {
          id: 'earnings-summary',
          label: ComponentLabels.EARNINGS_SUMMARY,
        },
        {
          id: 'valuation-update',
          label: ComponentLabels.VALUATION_UPDATE,
        },
        {
          id: 'post-results-review',
          label: ComponentLabels.POST_RESULTS_REVIEW,
        },
      ],
    },
    {
      id: 'monthly',
      label: ComponentLabels.MONTHLY,
      iconInitials: 'SH',
      iconColor: ComponentColors.ICON_PINK,
      subItems: [
        {
          id: 'monthly-summary',
          label: 'Monthly Summary',
        },
        {
          id: 'monthly-analysis',
          label: 'Monthly Analysis',
        },
      ],
    },
    {
      id: 'weekly',
      label: ComponentLabels.WEEKLY,
      iconInitials: 'WR',
      iconColor: ComponentColors.ICON_PURPLE,
      subItems: [
        {
          id: 'weekly-report',
          label: 'Weekly Report',
        },
        {
          id: 'weekly-update',
          label: 'Weekly Update',
        },
      ],
    },
    {
      id: 'daily',
      label: ComponentLabels.DAILY,
      iconInitials: 'DR',
      iconColor: ComponentColors.ICON_PINK,
      subItems: [
        {
          id: 'daily-summary',
          label: 'Daily Summary',
        },
        {
          id: 'daily-update',
          label: 'Daily Update',
        },
      ],
    },
  ],
};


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
      id: 'annual-report',
      label: COMPONENT_LABELS.ANNUAL_REPORT,
      iconInitials: 'AR',
      iconColor: COMPONENT_COLORS.ACTIVE_BORDER,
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
      label: COMPONENT_LABELS.QUARTERLY,
      iconInitials: 'MD',
      iconColor: COMPONENT_COLORS.ICON_ORANGE,
      isExpanded: true,
      subItems: [
        {
          id: 'earnings-summary',
          label: COMPONENT_LABELS.EARNINGS_SUMMARY,
        },
        {
          id: 'valuation-update',
          label: COMPONENT_LABELS.VALUATION_UPDATE,
        },
        {
          id: 'post-results-review',
          label: COMPONENT_LABELS.POST_RESULTS_REVIEW,
        },
      ],
    },
    {
      id: 'monthly',
      label: COMPONENT_LABELS.MONTHLY,
      iconInitials: 'SH',
      iconColor: COMPONENT_COLORS.ICON_PINK,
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
      label: COMPONENT_LABELS.WEEKLY,
      iconInitials: 'WR',
      iconColor: COMPONENT_COLORS.ICON_PURPLE,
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
      label: COMPONENT_LABELS.DAILY,
      iconInitials: 'DR',
      iconColor: COMPONENT_COLORS.ICON_PINK,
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


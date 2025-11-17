// utils/constants.ts
import { mdiArrowLeft, mdiArrowRight, mdiMagnify, mdiArrowUp, mdiCircleSmall } from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export const ComponentIcons = {
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  MAGNIFY: mdiMagnify,
  ARROW_UP: mdiArrowUp,
  CIRCLE_SMALL: mdiCircleSmall,
} as const;

export const ComponentColors = {
  TEXT_WHITE: '#FFFFFF',
  BORDER_DEFAULT: 'rgba(255, 255, 255, 0.1)',
  ICON_PRIMARY: themeColors.lightBlue,
  ACTIVE_BG: 'rgba(79, 195, 247, 0.1)',
  ACTIVE_BORDER: themeColors.lightBlue,
  ACTIVE_TEXT: themeColors.lightBlue,
  ICON_BG_BLUE: '#2D4A7C',
  ICON_ORANGE: '#FF9800',
  ICON_PINK: '#F63C6B',
  ICON_PURPLE: '#9C27B0',
} as const;

export const ComponentLabels = {
  REPORTS: 'Reports',
  SEARCH_STOCK: 'Search Stock',
  MICROPORT: 'Microport',
  ANNUAL_REPORT: 'Annual Report',
  QUARTERLY: 'Quarterly',
  MONTHLY: 'Monthly',
  WEEKLY: 'Weekly',
  DAILY: 'Daily',
  EARNINGS_SUMMARY: 'Earnings Summary',
  VALUATION_UPDATE: 'Valuation Update',
  POST_RESULTS_REVIEW: 'Post-results review',
} as const;


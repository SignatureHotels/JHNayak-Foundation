// utils/constants.ts
import { mdiArrowLeft, mdiArrowRight, mdiMagnify, mdiArrowUp, mdiCircleSmall } from '@mdi/js';
import { alpha } from '@mui/material';
import { themeColors } from '../../../theme/palette';

export const COMPONENT_ICONS = {
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  MAGNIFY: mdiMagnify,
  ARROW_UP: mdiArrowUp,
  CIRCLE_SMALL: mdiCircleSmall,
} as const;

export const COMPONENT_COLORS = {
  TEXT_WHITE: themeColors.white,
  BORDER_DEFAULT: alpha(themeColors.white, 0.1),
  ICON_PRIMARY: themeColors.lightBlue,
  ACTIVE_BG: alpha(themeColors.lightBlue, 0.1),
  ACTIVE_BORDER: themeColors.lightBlue,
  ACTIVE_TEXT: themeColors.lightBlue,
  ICON_BG_BLUE: '#2D4A7C', // Specific icon background color
  ICON_ORANGE: '#FF9800', // Specific icon color
  ICON_PINK: themeColors.red, // Using theme red
  ICON_PURPLE: '#9C27B0', // Specific icon color
} as const;

export const COMPONENT_LABELS = {
  REPORTS: 'Portfolio',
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


// utils/constants.ts
import { mdiArrowLeft, mdiArrowRight, mdiMagnify, mdiContentCopy } from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export const ComponentIcons = {
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  MAGNIFY: mdiMagnify,
  COPY: mdiContentCopy,
} as const;

export const ComponentColors = {
  TEXT_WHITE: '#FFFFFF',
  BORDER_DEFAULT: 'rgba(255, 255, 255, 0.1)',
  ICON_PRIMARY: themeColors.lightBlue,
} as const;

export const ComponentLabels = {
  FUNDAMENTALS: 'Fundamentals',
  SEARCH_STOCK: 'Search Stock',
  PRICE: 'Price',
  VALUATION: 'Valuation',
  EPS: 'EPS',
  DIVIDEND: 'Dividend',
  NET_INCOME: 'Net Income',
  REVENUE: 'Revenue',
  EBIDTA: 'EBIDTA',
  FREE_CASH_FLOW: 'Free Cash Flow',
  SHARES_OUTSTANDING: 'Shares Outstanding',
  RATIOS: 'Ratios',
  RETURN_OF_CAPITAL: 'Return of Capital',
  CASH_AND_DEBT: 'Cash & Debt',
} as const;


// utils/constants.ts
import { alpha } from '@mui/material';
import {
  mdiArrowLeft,
  mdiArrowRight,
  mdiMagnify,
  mdiContentCopy,
  mdiArrowTopLeftBottomRight,
  mdiClose,
} from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export const COMPONENT_ICONS = {
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  MAGNIFY: mdiMagnify,
  COPY: mdiContentCopy,
  EXPAND: mdiArrowTopLeftBottomRight,
  CLOSE: mdiClose,
} as const;

export const COMPONENT_COLORS = {
  TEXT_WHITE: themeColors.white,
  BORDER_DEFAULT: alpha(themeColors.white, 0.1),
  ICON_PRIMARY: themeColors.lightBlue,
} as const;

export const COMPONENT_LABELS = {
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


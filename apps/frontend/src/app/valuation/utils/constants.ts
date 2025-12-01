// utils/constants.ts
import { alpha } from '@mui/material';
import { mdiArrowLeft, mdiArrowRight, mdiMagnify, mdiCheck } from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export const COMPONENT_ICONS = {
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  MAGNIFY: mdiMagnify,
  CHECK: mdiCheck,
} as const;

export const COMPONENT_COLORS = {
  TEXT_WHITE: themeColors.white,
  BORDER_DEFAULT: alpha(themeColors.white, 0.1),
  ICON_PRIMARY: themeColors.lightBlue,
  PRICE_POSITIVE: themeColors.green,
  BUTTON_BORDER: themeColors.lightBlue,
  BUTTON_TEXT: themeColors.lightBlue,
  ICON_BG_DARK: themeColors.grey2,
  ICON_BG_BLUE: '#2D4A7C', // Dark blue for icon background - specific brand color
} as const;

export const COMPONENT_LABELS = {
  VALUATION: 'Portfolio',
  SEARCH_STOCK: 'Search Stock',
  EARNINGS: 'Earnings',
  CASH_FLOW: 'Cash Flow',
  MICROPORT: 'MICROPORT',
  ASSUMPTIONS: 'Assumptions',
  EPS_TTM: 'EPS (TTM)',
  CURRENT_EARNINGS_PE_TTM: 'Current Earnings PE (TTM)',
  EPS_GROWTH: 'EPS Growth',
  EPS_GROWTH_RATE: 'EPS Growth Rate',
  APPROPRIATE_EPS_MULTIPLE: 'Appropriate EPS Multiple',
  USE_FCF_MULTIPLE: 'Use FCF Multiple',
  DESIRED_RETURN: 'Desired Return',
  FIVE_YEAR_PROJECTION: '5-Year Projection',
  CALCULATION_RESULTS: 'Calculation Results',
  RETURN_FROM_TODAYS_PRICE: 'Return from today\'s price',
  ENTRY_PRICE_FOR_30_PERCENT_RETURN: 'Entry Price for 30% Return',
  PROJECTION: 'Projection',
  MICROPORT_SCIENTIFIC_CORPORATION: 'Microport Scientific Corporation',
  STOCK_PRICE: 'STOCK PRICE',
  MKT_CAP: 'MKT.CAP',
  SHARES_OUTSTANDING: 'SHARES OUTSTANDING',
  BASE: 'Base',
  BEAR: 'Bear',
  BULL: 'Bull',
  YEAR: 'YEAR',
  REVENUE: 'REVENUE',
  REV_GROWTH: 'REV GROWTH',
  NET_INCOME: 'NET INCOME',
  NET_INC_GROWTH: 'NET INC. GROWTH',
  NET_INC_MARGINS: 'NET INC. MARGINS',
  EPS: 'EPS',
  PE_LOW_EST: 'PE LOW EST.',
  PE_HIGH_EST: 'PE HIGH EST.',
  SHARE_PRICE_LOW: 'SHARE PRICE LOW',
  SHARE_PRICE_HIGH: 'SHARE PRICE HIGH',
  CAGR_LOW: 'CAGR LOW',
  CAGR_HIGH: 'CAGR HIGH',
  ENTER_VALUES: 'ENTER VALUES',
} as const;


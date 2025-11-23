import {
  mdiChevronLeft,
  mdiChevronRight,
  mdiChevronDown,
  mdiCalendar,
  mdiArrowLeft,
  mdiArrowRight,
  mdiClose,
  mdiMagnify,
} from '@mdi/js';
import { alpha } from '@mui/material';
import { themeColors } from '../../../theme/palette';

// ==================== ICON MAPS ====================

export const COMPONENT_ICONS = {
  CHEVRON_LEFT: mdiChevronLeft,
  CHEVRON_RIGHT: mdiChevronRight,
  CHEVRON_DOWN: mdiChevronDown,
  CALENDAR: mdiCalendar,
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  CLOSE: mdiClose,
  MAGNIFY: mdiMagnify,
} as const;

// ==================== COLORS ====================
// All colors use centralized themeColors from palette.ts

export const COMPONENT_COLORS = {
  // Primary icon color (used in headers)
  ICON_PRIMARY: themeColors.lightBlue,

  // Chart colors
  CHART_EPS: themeColors.lightBlue,
  CHART_REVENUE: themeColors.red,

  // Price change colors
  PRICE_POSITIVE: themeColors.green,
  PRICE_NEGATIVE: themeColors.red,

  // Text colors
  TEXT_WHITE: themeColors.white,
  TEXT_BLACK: themeColors.black,
  TEXT_GREY: alpha(themeColors.white, 0.5),
  TEXT_GREY_LIGHT: alpha(themeColors.white, 0.05),

  // Button colors
  BUTTON_CYAN: themeColors.primaryButtonBackground,
  BUTTON_CYAN_HOVER: alpha(themeColors.primaryButtonBackground, 0.9),
  BUTTON_CYAN_TEXT: themeColors.primaryButtonText,
  BUTTON_WHITE: themeColors.white,

  // Border colors
  BORDER_DEFAULT: alpha(themeColors.white, 0.1),
  BORDER_HOVER: alpha(themeColors.white, 0.2),
} as const;

// ==================== LABELS ====================

export const COMPONENT_LABELS = {
  EARNINGS: 'Earnings',
  SEARCH_STOCK: 'Search Stock',
  SEARCH_STOCKS_TICKER: 'Search stocks ticker or company',
  EARNINGS_THIS_WEEK: 'Earnings This Week',
  COUNTRY: 'Country',
  MARKET_CAP: 'Market Cap',
  ALL: 'All',
  NO_STOCKS_FOUND: 'No stocks found',
  EPS: 'EPS',
  REVENUE: 'Revenue',
  SHOW_ESTIMATES: 'Show Estimates',
  WHAT_TO_WATCH_FOR: 'What To Watch For',
  AI_GENERATED: 'AI Generated',
  EST: 'est',
  Q4_2025_EARNINGS: 'Q4 2025 Earnings',
  Q3_2025_EARNINGS: 'Q3 2025 Earnings',
  IN_DAYS: 'days',
  VIEW_LAST_TRANSCRIPT: 'View Last Transcript',
  PREVIOUS_EARNINGS: 'Previous Earnings',
} as const;

// ==================== COUNTRIES ====================

export const COUNTRIES = [
  'USA',
  'Japan',
  'China',
  'South Korea',
  'UK',
  'Germany',
  'Canada',
  'Denmark',
  'France',
] as const;

// ==================== MARKET CAPS ====================

export const MARKET_CAPS = [
  'All',
  'Large Cap',
  'Mid Cap',
  'Small Cap',
  'Micro Cap',
] as const;

// ==================== CHART CONFIG ====================

export const CHART_CONFIG = {
  LINE_CHART: {
    HEIGHT: 240,
    WIDTH: 368,
    PADDING: 50,
    DOT_RADIUS: 4,
    STROKE_WIDTH: 2,
    NUM_Y_LABELS: 4,
    GRID_LINE_COLOR: COMPONENT_COLORS.TEXT_GREY_LIGHT,
    GRID_LINE_WIDTH: 1,
    AXIS_LABEL_COLOR: COMPONENT_COLORS.TEXT_GREY,
    AXIS_LABEL_FONT_SIZE: 12,
    X_AXIS_LABEL_FONT_SIZE: 11,
    Y_AXIS_OFFSET: 10,
    X_AXIS_OFFSET: 20,
  },
} as const;



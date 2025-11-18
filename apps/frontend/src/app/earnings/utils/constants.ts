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

// ==================== ICON MAPS ====================

export const ComponentIcons = {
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

export const ComponentColors = {
  // Primary icon color (used in headers)
  ICON_PRIMARY: '#4FC3F7', // Light Blue

  // Chart colors
  CHART_EPS: '#4FC3F7', // Light Blue for EPS
  CHART_REVENUE: '#F63C6B', // Red for Revenue

  // Price change colors
  PRICE_POSITIVE: '#0FEDBE', // Green
  PRICE_NEGATIVE: '#F63C6B', // Red

  // Text colors
  TEXT_WHITE: '#FFFFFF',
  TEXT_BLACK: '#000000',
  TEXT_GREY: 'rgba(255, 255, 255, 0.5)',
  TEXT_GREY_LIGHT: 'rgba(255, 255, 255, 0.05)',

  // Button colors
  BUTTON_CYAN: '#00BCD4', // Vibrant cyan
  BUTTON_CYAN_HOVER: '#00ACC1', // Slightly darker cyan
  BUTTON_CYAN_TEXT: '#00BCD4', // Cyan text
  BUTTON_WHITE: '#FFFFFF', // White

  // Border colors
  BORDER_DEFAULT: 'rgba(255, 255, 255, 0.1)',
  BORDER_HOVER: 'rgba(255, 255, 255, 0.2)',
} as const;

// ==================== LABELS ====================

export const ComponentLabels = {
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
} as const;

// ==================== COUNTRIES ====================

export const Countries = [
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

export const MarketCaps = [
  'All',
  'Large Cap',
  'Mid Cap',
  'Small Cap',
  'Micro Cap',
] as const;

// ==================== CHART CONFIG ====================

export const ChartConfig = {
  LINE_CHART: {
    HEIGHT: 240,
    WIDTH: 368,
    PADDING: 50,
    DOT_RADIUS: 4,
    STROKE_WIDTH: 2,
    NUM_Y_LABELS: 4,
    GRID_LINE_COLOR: ComponentColors.TEXT_GREY_LIGHT,
    GRID_LINE_WIDTH: 1,
    AXIS_LABEL_COLOR: ComponentColors.TEXT_GREY,
    AXIS_LABEL_FONT_SIZE: 12,
    X_AXIS_LABEL_FONT_SIZE: 11,
    Y_AXIS_OFFSET: 10,
    X_AXIS_OFFSET: 20,
  },
} as const;



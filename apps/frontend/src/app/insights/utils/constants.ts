// utils/constants.ts
import {
  mdiArrowLeft,
  mdiArrowRight,
  mdiContentCopy,
  mdiMagnify,
} from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export const ComponentIcons = {
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  COPY: mdiContentCopy,
  MAGNIFY: mdiMagnify,
} as const;

export const ComponentColors = {
  ACCENT_BLUE: 'rgba(45, 202, 255, 0.5)',
  TEXT_WHITE: '#FFFFFF',
  TEXT_WHITE_70: 'rgba(255, 255, 255, 0.7)',
  TEXT_BLACK: '#000000',
  PRICE_GREEN: themeColors.green,
  CORRELATION_CARD:'#00B86E',
  PRICE_RED: themeColors.red,
  BORDER_DEFAULT: 'rgba(255, 255, 255, 0.1)',
  BG_BLACK: themeColors.black,
  BG_GREY1: themeColors.grey1,
  BG_GREY2: themeColors.grey2,
  // Alert priority colors
  ALERT_HIGH: themeColors.red,
  ALERT_MEDIUM: '#FF9800', // Orange
  ALERT_LOW: themeColors.green,
} as const;

export const ComponentLabels = {
  INSIGHTS: 'Insights',
  SEARCH_STOCK: 'Search Stock',
  PRICE_VOLATILITY_OVERLAY: 'Price + Volatility Overlay',
  ALERT: 'Alert:',
  VOLATILITY_SPIKE: 'Volatility spike > 2X baseline on',
  CURRENCY_HKD: 'HKD',
  CURRENCY_USD: 'USD',
  ALERTS: 'Alerts',
  EVENTS: 'Events',
  CASUALITY_ANALYSIS: 'Casuality Analysis',
  UPCOMING_EVENTS: 'Upcoming Events',
  DRIVER_ANALYSIS: 'Driver Analysis (Last 90 days)',
  AI_SUMMARY: 'AI Summary',
} as const;

export const LayoutConfig = {
  STOCK_INSIGHTS: {
    MAX_WIDTH: '945px',
    MIN_HEIGHT: '874px',
    GAP: '24px',
    HEADER_CARD_HEIGHT: '134px',
    LEFT_CARD_FLEX: 2.5,
    RIGHT_CARD_FLEX: 1,
  },
} as const;

export const FontSizes = {
  COMPANY_NAME: '14px',
  OVERLAY_LABEL: '12px',
  CURRENCY_LABEL: '12px',
  CURRENCY_VALUE: '12px',
  MAIN_PRICE: '32px',
  PRICE_CHANGE: '14px',
  ALERT_TEXT: '11px',
  CHART_TITLE: '16px',
} as const;

export const FontWeights = {
  REGULAR: 400,
  MEDIUM: 500,
  SEMIBOLD: 600,
  BOLD: 700,
} as const;

export const ChartConfig = {
  RSI_CHART: {
    HEIGHT: 322,
    // Left Y-axis range (RSI values)
    LEFT_Y_AXIS_MIN: 4,
    LEFT_Y_AXIS_MAX: 8,
    // Right Y-axis range (Percentage)
    RIGHT_Y_AXIS_MIN: 50,
    RIGHT_Y_AXIS_MAX: 70,
    // Threshold configuration
    THRESHOLD_PERCENT: 40.0,
    THRESHOLD_LEFT_AXIS: 5.2, // Maps 40% to ~5.2 on left axis
    // Colors
    FOREX_COLOR: '#4A90E2', // Blue (as per image)
    HSI_COLOR: '#FFFFFF', // White (as per image)
    PEER_COLOR: '#FF9800', // Orange
    MARKET_INDEX_COLOR: '#9C27B0', // Purple
    THRESHOLD_LINE_COLOR: '#FF9800', // Orange (as per image)
    SHADED_AREA_COLOR: 'rgba(74, 144, 226, 0.2)', // Light blue with opacity (lighter for cleaner look)
    GRID_LINE_COLOR: 'rgba(255, 255, 255, 0.08)',
    AXIS_LABEL_COLOR: 'rgba(255, 255, 255, 0.7)',
  },
  VOLATILITY_CHART: {
    HEIGHT: 322,
    // Left Y-axis range (same as RSI)
    LEFT_Y_AXIS_MIN: 4,
    LEFT_Y_AXIS_MAX: 8,
    // Right Y-axis range (Percentage)
    RIGHT_Y_AXIS_MIN: 50,
    RIGHT_Y_AXIS_MAX: 70,
    // Threshold configuration
    THRESHOLD_PERCENT: 40.0,
    THRESHOLD_LEFT_AXIS: 5.2, // Maps 40% to ~5.2 on left axis
    // Colors
    VOLATILITY_30_COLOR: '#F63C6B', // Pink/Red
    VOLATILITY_60_COLOR: '#FF9800', // Orange
    VOLATILITY_90_COLOR: '#9C27B0', // Purple
    PRICE_COLOR: '#FFFFFF', // White
    THRESHOLD_LINE_COLOR: '#FF9800', // Orange
    SHADED_AREA_COLOR: 'rgba(246, 60, 107, 0.2)', // Light pink/red with opacity
    GRID_LINE_COLOR: 'rgba(255, 255, 255, 0.08)',
    AXIS_LABEL_COLOR: 'rgba(255, 255, 255, 0.7)',
  },
  CASUALITY_CHART: {
    HEIGHT: 322,
    // Left Y-axis range (same as RSI)
    LEFT_Y_AXIS_MIN: 4,
    LEFT_Y_AXIS_MAX: 8,
    // Right Y-axis range (Percentage)
    RIGHT_Y_AXIS_MIN: 20,
    RIGHT_Y_AXIS_MAX: 70,
    // Colors
    CAUSALITY_1_COLOR: '#4A90E2', // Blue
    CAUSALITY_2_COLOR: '#0FEDBE', // Green
    CAUSALITY_3_COLOR: '#FF9800', // Orange
    GRID_LINE_COLOR: 'rgba(255, 255, 255, 0.08)',
    AXIS_LABEL_COLOR: 'rgba(255, 255, 255, 0.7)',
  },
} as const;

export const ChartLabels = {
  RSI_TITLE: 'RSI',
  FOREX: 'Forex',
  HSI: 'HSI',
  PEER: 'Peer',
  MARKET_INDEX: 'Market Index',
  VOLATILITY_OVERVIEW: 'Volatility Overview',
  VOLATILITY_30_DAYS: '30 Days Volatility',
  VOLATILITY_60_DAYS: '60 Days Volatility',
  VOLATILITY_90_DAYS: '90 Days Volatility',
  PRICE: 'Price',
  CORRELATION_HEATMAP: 'Correlation Heatmap',
  VOLATILITY_VS_BENCHMARK: 'Volatility VS Benchmark',
} as const;

// Volatility RSI title values
export const VOLATILITY_RSI_TITLE = {
  PERIOD: 14,
  FOREX: 62,
  HSI: 56,
} as const;


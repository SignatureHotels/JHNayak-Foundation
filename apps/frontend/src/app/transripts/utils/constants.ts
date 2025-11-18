// utils/constants.ts
import { mdiArrowLeft, mdiArrowRight, mdiPlay, mdiPause, mdiMagnify } from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export const ComponentIcons = {
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  PLAY: mdiPlay,
  PAUSE: mdiPause,
  MAGNIFY: mdiMagnify,
} as const;

export const ComponentColors = {
  TEXT_WHITE: '#FFFFFF',
  TEXT_WHITE_70: 'rgba(255, 255, 255, 0.7)',
  TEXT_BLACK: '#000000',
  BORDER_DEFAULT: 'rgba(255, 255, 255, 0.1)',
  BORDER_HOVER: 'rgba(255, 255, 255, 0.2)',
  BG_GREY1: themeColors.grey1,
  BG_GREY2: themeColors.grey2,
  PRICE_RED: themeColors.red,
  ICON_PRIMARY: themeColors.lightBlue,
  // Quarter colors
  Q1_COLOR: '#F63C6B', // Light pink
  Q2_COLOR: '#FF9800', // Light orange
  Q3_COLOR: '#4A90E2', // Light blue
  Q4_COLOR: '#9C27B0', // Light purple
  SELECTED_BORDER: '#4A90E2', // Light blue for selected item
  SELECTED_TEXT: '#4A90E2', // Light blue for selected text
} as const;

export const ComponentLabels = {
  TRANSCRIPT: 'Transcript',
  SEARCH_STOCK: 'Search Stock',
  PRESENTATION: 'Presentation',
  QA: 'Q&A',
  AI_GENERATED: 'AI Generated',
  EARNINGS_CALL: 'Earnings Call',
} as const;


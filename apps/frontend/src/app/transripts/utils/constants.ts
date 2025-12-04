// utils/constants.ts
import { mdiArrowLeft, mdiArrowRight, mdiPlay, mdiPause, mdiMagnify } from '@mdi/js';
import { alpha } from '@mui/material';
import { themeColors } from '../../../theme/palette';

export const COMPONENT_ICONS = {
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  PLAY: mdiPlay,
  PAUSE: mdiPause,
  MAGNIFY: mdiMagnify,
} as const;

export const COMPONENT_COLORS = {
  TEXT_WHITE: themeColors.white,
  TEXT_WHITE_70: alpha(themeColors.white, 0.7),
  TEXT_BLACK: themeColors.black,
  BORDER_DEFAULT: alpha(themeColors.white, 0.1),
  BORDER_HOVER: alpha(themeColors.white, 0.2),
  BG_GREY1: themeColors.grey1,
  BG_GREY2: themeColors.grey2,
  PRICE_RED: themeColors.red,
  ICON_PRIMARY: themeColors.lightBlue,
  // Quarter colors (brand-specific colors for quarters)
  Q1_COLOR: themeColors.red, // Using theme red for Q1
  Q2_COLOR: '#FF9800', // Light orange (brand-specific color)
  Q3_COLOR: themeColors.lightBlue, // Using theme lightBlue for Q3
  Q4_COLOR: '#9C27B0', // Light purple (brand-specific color)
  SELECTED_BORDER: themeColors.lightBlue, // Using theme lightBlue for selected item
  SELECTED_TEXT: themeColors.lightBlue, // Using theme lightBlue for selected text
} as const;

export const COMPONENT_LABELS = {
  TRANSCRIPT: 'Transcripts',
  SEARCH_STOCK: 'Search Stock',
  PRESENTATION: 'Presentation',
  QA: 'Q&A',
  AI_GENERATED: 'AI Generated',
  EARNINGS_CALL: 'Earnings Call',
} as const;


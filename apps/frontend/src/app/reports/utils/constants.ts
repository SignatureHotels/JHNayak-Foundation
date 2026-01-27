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
  ICON_BLUE: '#2196f3',
  ICON_ORANGE: '#FF9800', // Specific icon color
  ICON_PINK: themeColors.red, // Using theme red
  ICON_PURPLE: '#9C27B0', // Specific icon color
  GRADIENT_PRIMARY: `linear-gradient(90deg, ${themeColors.lightBlue} 0%, ${themeColors.primaryButtonBackground} 100%)`,
  BG_DISABLED: themeColors.disabledButtonBackground,
} as const;

export const COMPONENT_LABELS = {
  REPORTS: 'Reports',
  SEARCH_STOCK: 'Search Stock',
  MICROPORT: 'Microport',
  QUARTERLY: 'Quarterly',
  MONTHLY: 'Monthly',
  WEEKLY: 'Weekly',
} as const;


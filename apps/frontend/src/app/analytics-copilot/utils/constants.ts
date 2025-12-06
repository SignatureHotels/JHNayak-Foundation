import { alpha } from '@mui/material';
import { mdiArrowLeft, mdiArrowRight, mdiMagnify } from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export const COMPONENT_ICONS = {
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  MAGNIFY: mdiMagnify,
} as const;

export const COMPONENT_COLORS = {
  ACCENT_BLUE: alpha(themeColors.lightBlue, 0.5),
  TEXT_WHITE: themeColors.white,
  ICON_PRIMARY: themeColors.lightBlue,
} as const;

export const COMPONENT_LABELS = { 
  RESEARCH_COPILOT: 'Research Copilot',
  SEARCH_STOCK: 'Search Stock',
} as const;


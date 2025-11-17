import { mdiArrowLeft, mdiArrowRight, mdiMagnify } from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export const ComponentIcons = {
  ARROW_LEFT: mdiArrowLeft,
  ARROW_RIGHT: mdiArrowRight,
  MAGNIFY: mdiMagnify,
} as const;

export const ComponentColors = {
  ACCENT_BLUE: 'rgba(45, 202, 255, 0.5)',
  TEXT_WHITE: '#FFFFFF',
  ICON_PRIMARY: themeColors.lightBlue,
} as const;

export const ComponentLabels = {
  RESEARCH_COPILOT: 'Research Copilot',
  SEARCH_STOCK: 'Search Stock',
} as const;


import {
  mdiMagnifyPlus,
  mdiMagnifyMinus,
  mdiFitToScreen,
  mdiArrowTopLeftBottomRight,
  mdiPencil,
  mdiClose,
  mdiShareVariant,
  mdiLink,
  mdiEmail,
  mdiDownload,
  mdiFileDocument,
  mdiMicrosoftExcel,
  mdiContentCopy,
  mdiFullscreenExit,
  mdiCheck,
  mdiChevronLeft,
  mdiChevronRight,
} from '@mdi/js';
import { themeColors } from '../../../theme/palette';

export const CHART_COLORS = {
  primary: '#FF8A00', // Orange for bars - specific chart color
  background: themeColors.black,
};

export const AI_SUGGESTION_COLOR = themeColors.green;

export const ICONS = {
  zoomIn: mdiMagnifyPlus,
  zoomOut: mdiMagnifyMinus,
  fitToScreen: mdiFitToScreen,
  fullscreen: mdiArrowTopLeftBottomRight,
  fullscreenExit: mdiFullscreenExit,
  edit: mdiPencil,
  close: mdiClose,
  share: mdiShareVariant,
  link: mdiLink,
  email: mdiEmail,
  download: mdiDownload,
  pdf: mdiFileDocument,
  excel: mdiMicrosoftExcel,
  copy: mdiContentCopy,
  check: mdiCheck,
  chevronLeft: mdiChevronLeft,
  chevronRight: mdiChevronRight,
};

export const COMPONENT_ICONS = {
  ZOOM_IN: mdiMagnifyPlus,
  ZOOM_OUT: mdiMagnifyMinus,
  COPY: mdiContentCopy,
  FULLSCREEN: mdiArrowTopLeftBottomRight,
  FULLSCREEN_EXIT: mdiFullscreenExit,
  PENCIL: mdiPencil,
};

export const COMPONENT_COLORS = {
  TEXT_WHITE: themeColors.white,
};

export const COMPONENT_LABELS = {
  GROWTH_PER_YEAR: 'Growth Per Year',
  EXECUTIVE_SUMMARY: 'Executive summary',
  AI_SUGGESTION: 'AI Suggestion',
};

export const CHART_CONFIG = {
  BARCHART: {
    MAX_VALUE: 40,
    Y_AXIS_LABELS: [0, 15, 25, 35],
  },
};


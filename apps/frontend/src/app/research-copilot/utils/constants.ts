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
} from '@mdi/js';

export const CHART_COLORS = {
  primary: '#FF8A00', // Orange for bars
  background: '#0A0A0A',
};

export const AI_SUGGESTION_COLOR = '#0FEDBE'; // Turquoise/light blue

export const ICONS = {
  zoomIn: mdiMagnifyPlus,
  zoomOut: mdiMagnifyMinus,
  fitToScreen: mdiFitToScreen,
  fullscreen: mdiArrowTopLeftBottomRight,
  edit: mdiPencil,
  close: mdiClose,
  share: mdiShareVariant,
  link: mdiLink,
  email: mdiEmail,
  download: mdiDownload,
  pdf: mdiFileDocument,
  excel: mdiMicrosoftExcel,
  copy: mdiContentCopy,
};

export const ComponentIcons = {
  ZOOM_IN: mdiMagnifyPlus,
  ZOOM_OUT: mdiMagnifyMinus,
  COPY: mdiContentCopy,
  FULLSCREEN: mdiArrowTopLeftBottomRight,
  PENCIL: mdiPencil,
};

export const ComponentColors = {
  TEXT_WHITE: '#FFFFFF',
};

export const ComponentLabels = {
  GROWTH_PER_YEAR: 'Growth Per Year',
  EXECUTIVE_SUMMARY: 'Executive summary',
  AI_SUGGESTION: 'AI Suggestion',
};

export const ChartConfig = {
  BARCHART: {
    MAX_VALUE: 40,
    Y_AXIS_LABELS: [0, 15, 25, 35],
  },
};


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
} from '@mdi/js';

export const CHART_COLORS = {
  primary: '#FF9800', // Orange for bars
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
};

export const ComponentLabels = {
  GROWTH_PER_YEAR: 'Growth Per Year',
};

export const ChartConfig = {
  BARCHART: {
    MAX_VALUE: 40,
    Y_AXIS_LABELS: [0, 15, 25, 35],
  },
};


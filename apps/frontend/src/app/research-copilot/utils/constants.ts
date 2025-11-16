import {
  mdiMagnify,
  mdiMagnifyPlus,
  mdiFitToScreen,
  mdiFullscreen,
  mdiPencil,
} from '@mdi/js';

export const CHART_COLORS = {
  primary: '#FF9800', // Orange for bars
  background: '#0A0A0A',
};

export const AI_SUGGESTION_COLOR = '#0FEDBE'; // Turquoise/light blue

export const ICONS = {
  zoom: mdiMagnify,
  zoomIn: mdiMagnifyPlus,
  fitToScreen: mdiFitToScreen,
  fullscreen: mdiFullscreen,
  edit: mdiPencil,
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


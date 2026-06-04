import { mdiArrowLeft, mdiMagnify } from '@mdi/js';

export const COMPONENT_ICONS = {
  ARROW_LEFT: mdiArrowLeft,
  MAGNIFY: mdiMagnify,
} as const;

export const COMPONENT_LABELS = {
  NEWS: 'News',
  SEARCH_STOCK: 'Search ticker or company name',
  SEARCH_NEWS: 'Search news',
  FROM: 'From',
  TO: 'To',
  CLEAR: 'Clear',
} as const;

import { mdiArrowRight, mdiMagnify } from '@mdi/js';

export const COMPONENT_ICONS = {
  ARROW_RIGHT: mdiArrowRight,
  MAGNIFY: mdiMagnify,
} as const;

export const COMPONENT_LABELS = {
  TECHNICAL_INDICATOR: 'Technical Indicator',
  SEARCH_STOCK: 'Search Stock',
  TIME_PERIOD: 'Time Period',
} as const;

export const TIME_PERIOD_OPTIONS = [
  { label: '1 Day', value: '1d' },
  { label: '1 Month', value: '1m' },
  { label: '2 Months', value: '2m' },
  { label: '3 Months', value: '3m' },
  { label: '6 Months', value: '6m' },
  { label: '1 Year', value: '1y' },
] as const;

export type TimePeriodValue = (typeof TIME_PERIOD_OPTIONS)[number]['value'];

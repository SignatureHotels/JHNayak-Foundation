import {
  mdiCamera,
  mdiChartLineVariant,
  mdiClose,
  mdiFormatText,
  mdiFountainPenTip,
  mdiMagnifyMinus,
  mdiMagnifyPlus,
  mdiPencil,
  mdiVectorPolyline,
} from '@mdi/js';
import { TimePeriodValue } from '../../utils/constants';
import { ChartDisplayMode, IndicatorName } from './types';

export const EOD_FETCH_DAYS_BY_PERIOD: Record<
  Exclude<TimePeriodValue, '1d'>,
  number
> = {
  '1m': 45,
  '2m': 80,
  '3m': 120,
  '6m': 240,
  '1y': 430,
};

export const MAX_VISIBLE_CANDLES_BY_PERIOD: Record<TimePeriodValue, number> = {
  '1d': 420,
  '1m': 45,
  '2m': 80,
  '3m': 120,
  '6m': 240,
  '1y': 430,
};

/**
 * Chart toggle → vw_technical_indicator_analysis.metric name(s).
 * Only metrics that exist in the view are plotted; missing ones fall back to Highcharts.
 */
export const DB_CHART_METRICS = {
  SMA20: ['SMA 20'],
  SMA50: ['SMA 50'],
  SMA200: ['SMA 200'],
  RSI: ['RSI (14)'],
  MACD: ['MACD Line', 'MACD Signal', 'MACD Histogram'],
  VWAP: ['VWAP'],
  Bollinger: ['Bollinger Upper', 'Bollinger Middle', 'Bollinger Lower'],
} as const;

export type DbChartIndicatorName = keyof typeof DB_CHART_METRICS;

export const DB_BACKED_INDICATORS: DbChartIndicatorName[] = [
  'SMA20',
  'SMA50',
  'SMA200',
  'RSI',
  'MACD',
  'VWAP',
  'Bollinger',
];

export const INDICATORS: IndicatorName[] = [
  'SMA20',
  'SMA50',
  'SMA200',
  'RSI',
  'MACD',
  'Volume',
  'VWAP',
  'Bollinger',
];

export const DEFAULT_ACTIVE_INDICATORS: IndicatorName[] = ['Volume', 'RSI'];

export const CHART_MODE_TOOLS: Array<{
  label: string;
  mode: ChartDisplayMode;
  icon?: string;
}> = [
  { label: 'Candlestick view', mode: 'candlestick' },
  { label: 'Line view', mode: 'line', icon: mdiChartLineVariant },
];

export const TOOLBAR_ICONS = [
  { label: 'Drawing tools', icon: mdiFountainPenTip },
  { label: 'Clear drawing', icon: mdiClose },
  { label: 'Snapshot', icon: mdiCamera },
  { label: 'Zoom in', icon: mdiMagnifyPlus },
  { label: 'Zoom out', icon: mdiMagnifyMinus },
  { label: 'Text annotation', icon: mdiFormatText },
  { label: 'Trend line', icon: mdiVectorPolyline },
  { label: 'Edit drawing', icon: mdiPencil },
] as const;

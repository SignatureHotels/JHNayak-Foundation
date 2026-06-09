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

export const EOD_DAYS_BY_PERIOD: Record<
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
  { label: 'Indicators', icon: mdiChartLineVariant },
  { label: 'Trend line', icon: mdiVectorPolyline },
  { label: 'Edit drawing', icon: mdiPencil },
] as const;

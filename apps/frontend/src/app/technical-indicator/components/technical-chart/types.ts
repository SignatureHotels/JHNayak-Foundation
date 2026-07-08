import { TimePeriodValue } from '../../utils/constants';

export type ChartCandle = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type TechnicalChartProps = {
  selectedPeriod: TimePeriodValue;
  onPeriodChange: (period: TimePeriodValue) => void;
  shouldFetchWhenInView?: boolean;
};

export type ChartDisplayMode = 'candlestick' | 'line';
export type ChartInteractionMode = 'line' | 'trendLine' | 'text' | 'edit';
export type ChartThemeMode = 'dark' | 'light';

export type IndicatorName =
  | 'SMA20'
  | 'SMA50'
  | 'SMA200'
  | 'RSI'
  | 'MACD'
  | 'Volume'
  | 'VWAP'
  | 'Bollinger';

export type DrawingPoint = [number, number];
export type DrawingLine = [DrawingPoint, DrawingPoint];
export type DrawingClickPosition = {
  chartX: number;
  chartY: number;
};

export type TextAnnotation = {
  id: string;
  point: DrawingPoint;
  text: string;
};

export type PendingTextAnnotation = {
  point: DrawingPoint;
  position: DrawingClickPosition;
};

export type DrawingSelection =
  | {
    type: 'line';
    index: number;
    position: DrawingClickPosition;
  }
  | {
    type: 'text';
    id: string;
    position: DrawingClickPosition;
  };

export type AutoPriceLevel = {
  type: 'support' | 'resistance';
  price: number;
  touches: number;
  source?: 'computed' | 'ai';
};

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

export type TextAnnotation = {
  id: string;
  point: DrawingPoint;
  text: string;
};

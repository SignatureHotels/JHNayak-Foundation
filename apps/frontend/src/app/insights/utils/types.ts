export type AlertPriority = 'High' | 'Medium' | 'Low';

export interface AlertData {
  id: string;
  priority: AlertPriority;
  source: string;
  headline: string;
  date: string;
}

export interface EventData {
  id: string;
  source: string;
  headline: string;
  description?: string;
  date: string;
  time: string;
  url?: string | null;
  sourceIsLinkable?: boolean;
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  time: string;
}

export type UpcomingEvent = EventItem;

export interface DriverAnalysisItem extends EventItem {
  change?: string; // Optional percentage change like "+2%"
}

export interface RSIDataPoint {
  date: string;
  forex: number;
  hsi: number;
  peer?: number;
  marketIndex?: number;
}

export interface VolatilityBenchmarkData {
  name: string;
  volatility: number;
  maxVolatility: number;
  multiplier?: number;
}

export interface CorrelationData {
  row: string;
  column: string;
  value: number;
}


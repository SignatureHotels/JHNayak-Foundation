export interface StockData {
  ticker: string;
  company: string;
  quantity: number;
  lastPrice: number;
  value: number;
  dailyChange: number;
  volume_30d: 'Low' | 'Medium' | 'High';
  sentiment: number;
  flag: string;
  comparisonMetrics?: Record<string, number | string>;
}

export interface ComparisonMetric {
  key: string;
  label: string;
  format: (value: number | string) => string;
  industryAverage: string;
}

export interface NewsData {
  title: string;
  date: Date;
  trend: 'positive' | 'negative' | 'neutral';
  url?: string;
}

export interface UpcomingEarningData {
  company: string;
  ticker: string;
  estimatedEarnings: number;
  date: Date;
  value: number;
}

export interface AlertData {
  source: string;
  date: Date;
  title: string;
  url?: string;
}

export interface SectorAllocationData {
  sector: string;
  allocation: number;
}

export interface PortfolioChartDataPoint {
  x: string;
  y: number;
  benchmarks?: Record<string, number>;
  drawdown?: number;
  event?: boolean;
  eventsList?: Array<{
    ticker: string;
    event_type: string;
    event_description: string;
  }>;
}

export type Period = '1D' | '1W' | '1M' | '3M' | '1Y' | 'ALL';

export interface PortfolioPeriodData {
  value: number;
  change: number;
  changePercentage: number;
  chartData: PortfolioChartDataPoint[];
}

export type PortfolioValueData = Record<Period, PortfolioPeriodData>;

export interface FilterOptions {
  sectors: string[];
  sentiments: string[];
  marketCaps: string[];
}
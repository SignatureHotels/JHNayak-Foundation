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
}

export interface NewsData {
  title: string;
  source: string;
  date: Date;
  trend: 'positive' | 'negative' | 'neutral';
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
}

export interface StockData {
  ticker: string;
  company: string;
  quantity: number;
  lastPrice: number;
  value: number;
  dailyChange: number;
  volume_30d: number;
  sentiment: number;
  flag: string;
}

import { Flags } from '../utils/constants';
import { StockData } from '../utils/types';

export const stocksData: StockData[] = [
  {
    ticker: 'AAPL',
    company: 'Apple Inc.',
    quantity: 100,
    lastPrice: 150.75,
    value: 15075,
    dailyChange: 0.02,
    volume_30d: 1000000,
    sentiment: 0.8,
    flag: Flags.EARNINGS,
  },
];

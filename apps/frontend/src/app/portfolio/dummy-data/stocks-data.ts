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
    volume_30d: 'Low',
    sentiment: 0.8,
    flag: Flags.EARNINGS,
  },
  {
    ticker: 'AAPL',
    company: 'Apple Inc.',
    quantity: 100,
    lastPrice: 150.75,
    value: 15075,
    dailyChange: -56.89,
    volume_30d: 'High',
    sentiment: 0.8,
    flag: Flags.POLICY_RISK,
  },
  {
    ticker: 'AAPL',
    company: 'Apple Inc.',
    quantity: 100,
    lastPrice: 150.75,
    value: 15075,
    dailyChange: 56.89,
    volume_30d: 'Medium',
    sentiment: 0.8,
    flag: Flags.VOLUME_SPIKE,
  },
];

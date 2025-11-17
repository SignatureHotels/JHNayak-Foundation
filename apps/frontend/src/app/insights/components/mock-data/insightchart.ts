import { RSIDataPoint } from '../../utils/types';

// Mock RSI data - 30 data points with Peer and Market Index
export const rsiChartData: RSIDataPoint[] = [
  { date: '2024-01-01', forex: 6.5, hsi: 5.2, peer: 5.8, marketIndex: 5.5 },
  { date: '2024-01-02', forex: 7.1, hsi: 5.8, peer: 6.2, marketIndex: 6.0 },
  { date: '2024-01-03', forex: 6.8, hsi: 5.5, peer: 6.0, marketIndex: 5.7 },
  { date: '2024-01-04', forex: 7.5, hsi: 6.1, peer: 6.5, marketIndex: 6.3 },
  { date: '2024-01-05', forex: 8.2, hsi: 6.8, peer: 7.0, marketIndex: 6.8 },
  { date: '2024-01-06', forex: 7.9, hsi: 6.5, peer: 6.8, marketIndex: 6.5 },
  { date: '2024-01-07', forex: 7.3, hsi: 6.0, peer: 6.3, marketIndex: 6.1 },
  { date: '2024-01-08', forex: 6.9, hsi: 5.7, peer: 6.0, marketIndex: 5.8 },
  { date: '2024-01-09', forex: 7.6, hsi: 6.3, peer: 6.6, marketIndex: 6.4 },
  { date: '2024-01-10', forex: 8.1, hsi: 6.9, peer: 7.2, marketIndex: 7.0 },
  { date: '2024-01-11', forex: 7.4, hsi: 6.2, peer: 6.5, marketIndex: 6.3 },
  { date: '2024-01-12', forex: 6.7, hsi: 5.6, peer: 5.9, marketIndex: 5.7 },
  { date: '2024-01-13', forex: 7.8, hsi: 6.4, peer: 6.8, marketIndex: 6.5 },
  { date: '2024-01-14', forex: 8.3, hsi: 7.0, peer: 7.4, marketIndex: 7.2 },
  { date: '2024-01-15', forex: 7.7, hsi: 6.6, peer: 7.0, marketIndex: 6.8 },
  { date: '2024-01-16', forex: 7.2, hsi: 6.1, peer: 6.5, marketIndex: 6.2 },
  { date: '2024-01-17', forex: 6.9, hsi: 5.8, peer: 6.2, marketIndex: 6.0 },
  { date: '2024-01-18', forex: 7.5, hsi: 6.3, peer: 6.7, marketIndex: 6.4 },
  { date: '2024-01-19', forex: 8.0, hsi: 6.8, peer: 7.2, marketIndex: 6.9 },
  { date: '2024-01-20', forex: 7.6, hsi: 6.4, peer: 6.8, marketIndex: 6.5 },
  { date: '2024-01-21', forex: 7.1, hsi: 6.0, peer: 6.4, marketIndex: 6.1 },
  { date: '2024-01-22', forex: 6.8, hsi: 5.7, peer: 6.1, marketIndex: 5.8 },
  { date: '2024-01-23', forex: 7.4, hsi: 6.2, peer: 6.6, marketIndex: 6.3 },
  { date: '2024-01-24', forex: 7.9, hsi: 6.7, peer: 7.1, marketIndex: 6.8 },
  { date: '2024-01-25', forex: 8.2, hsi: 7.0, peer: 7.4, marketIndex: 7.1 },
  { date: '2024-01-26', forex: 7.7, hsi: 6.5, peer: 6.9, marketIndex: 6.6 },
  { date: '2024-01-27', forex: 7.3, hsi: 6.1, peer: 6.5, marketIndex: 6.2 },
  { date: '2024-01-28', forex: 6.9, hsi: 5.8, peer: 6.2, marketIndex: 5.9 },
  { date: '2024-01-29', forex: 7.5, hsi: 6.3, peer: 6.7, marketIndex: 6.4 },
  { date: '2024-01-30', forex: 8.0, hsi: 6.8, peer: 7.2, marketIndex: 6.9 },
];

// RSI threshold value
export const RSI_THRESHOLD = 40.0;

// RSI title values
export const RSI_TITLE = {
  PERIOD: 14,
  FOREX: 62,
  HSI: 56,
};


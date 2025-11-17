export interface VolatilityDataPoint {
  date: string;
  volatility30Days: number;
  volatility60Days: number;
  volatility90Days: number;
  price: number;
}

// Mock Volatility data - 30 data points
export const volatilityChartData: VolatilityDataPoint[] = [
  { date: '2024-01-01', volatility30Days: 6.8, volatility60Days: 6.2, volatility90Days: 5.8, price: 5.5 },
  { date: '2024-01-02', volatility30Days: 7.2, volatility60Days: 6.5, volatility90Days: 6.0, price: 5.8 },
  { date: '2024-01-03', volatility30Days: 7.0, volatility60Days: 6.3, volatility90Days: 5.9, price: 5.6 },
  { date: '2024-01-04', volatility30Days: 7.6, volatility60Days: 6.8, volatility90Days: 6.3, price: 6.1 },
  { date: '2024-01-05', volatility30Days: 8.0, volatility60Days: 7.2, volatility90Days: 6.8, price: 6.8 },
  { date: '2024-01-06', volatility30Days: 7.8, volatility60Days: 7.0, volatility90Days: 6.6, price: 6.5 },
  { date: '2024-01-07', volatility30Days: 7.4, volatility60Days: 6.7, volatility90Days: 6.2, price: 6.0 },
  { date: '2024-01-08', volatility30Days: 7.1, volatility60Days: 6.4, volatility90Days: 6.0, price: 5.7 },
  { date: '2024-01-09', volatility30Days: 7.7, volatility60Days: 6.9, volatility90Days: 6.5, price: 6.3 },
  { date: '2024-01-10', volatility30Days: 8.1, volatility60Days: 7.3, volatility90Days: 6.9, price: 6.9 },
  { date: '2024-01-11', volatility30Days: 7.5, volatility60Days: 6.8, volatility90Days: 6.4, price: 6.2 },
  { date: '2024-01-12', volatility30Days: 7.0, volatility60Days: 6.3, volatility90Days: 5.9, price: 5.6 },
  { date: '2024-01-13', volatility30Days: 7.9, volatility60Days: 7.1, volatility90Days: 6.7, price: 6.4 },
  { date: '2024-01-14', volatility30Days: 8.2, volatility60Days: 7.5, volatility90Days: 7.1, price: 7.0 },
  { date: '2024-01-15', volatility30Days: 7.8, volatility60Days: 7.2, volatility90Days: 6.8, price: 6.6 },
  { date: '2024-01-16', volatility30Days: 7.3, volatility60Days: 6.8, volatility90Days: 6.4, price: 6.1 },
  { date: '2024-01-17', volatility30Days: 7.1, volatility60Days: 6.6, volatility90Days: 6.2, price: 5.8 },
  { date: '2024-01-18', volatility30Days: 7.6, volatility60Days: 7.0, volatility90Days: 6.6, price: 6.3 },
  { date: '2024-01-19', volatility30Days: 8.0, volatility60Days: 7.4, volatility90Days: 7.0, price: 6.8 },
  { date: '2024-01-20', volatility30Days: 7.7, volatility60Days: 7.1, volatility90Days: 6.7, price: 6.4 },
  { date: '2024-01-21', volatility30Days: 7.2, volatility60Days: 6.7, volatility90Days: 6.3, price: 6.0 },
  { date: '2024-01-22', volatility30Days: 7.0, volatility60Days: 6.5, volatility90Days: 6.1, price: 5.7 },
  { date: '2024-01-23', volatility30Days: 7.5, volatility60Days: 6.9, volatility90Days: 6.5, price: 6.2 },
  { date: '2024-01-24', volatility30Days: 7.9, volatility60Days: 7.3, volatility90Days: 6.9, price: 6.7 },
  { date: '2024-01-25', volatility30Days: 8.2, volatility60Days: 7.6, volatility90Days: 7.2, price: 7.0 },
  { date: '2024-01-26', volatility30Days: 7.8, volatility60Days: 7.2, volatility90Days: 6.8, price: 6.5 },
  { date: '2024-01-27', volatility30Days: 7.4, volatility60Days: 6.9, volatility90Days: 6.5, price: 6.1 },
  { date: '2024-01-28', volatility30Days: 7.1, volatility60Days: 6.6, volatility90Days: 6.2, price: 5.8 },
  { date: '2024-01-29', volatility30Days: 7.6, volatility60Days: 7.0, volatility90Days: 6.6, price: 6.3 },
  { date: '2024-01-30', volatility30Days: 8.0, volatility60Days: 7.4, volatility90Days: 7.0, price: 6.8 },
];

// Volatility RSI title values (same as RSI chart)
export const VOLATILITY_RSI_TITLE = {
  PERIOD: 14,
  FOREX: 62,
  HSI: 56,
};


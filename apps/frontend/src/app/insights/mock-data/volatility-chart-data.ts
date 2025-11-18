export interface VolatilityDataPoint {
  month: string;
  volatility30Days: number;
  volatility60Days: number;
  volatility90Days: number;
  price: number;
}

export interface VolatilityChartData {
  data: VolatilityDataPoint[];
}

export const volatilityChartData: VolatilityChartData = {
  data: [
    { month: 'Jan', volatility30Days: 5.2, volatility60Days: 5.5, volatility90Days: 5.8, price: 5.3 },
    { month: 'Feb', volatility30Days: 4.8, volatility60Days: 5.2, volatility90Days: 5.6, price: 5.0 },
    { month: 'Mar', volatility30Days: 5.5, volatility60Days: 5.8, volatility90Days: 6.0, price: 5.6 },
    { month: 'Apr', volatility30Days: 4.9, volatility60Days: 5.3, volatility90Days: 5.7, price: 5.1 },
    { month: 'May', volatility30Days: 5.3, volatility60Days: 5.6, volatility90Days: 5.9, price: 5.4 },
    { month: 'Jun', volatility30Days: 5.1, volatility60Days: 5.4, volatility90Days: 5.7, price: 5.2 },
    { month: 'July', volatility30Days: 5.6, volatility60Days: 5.9, volatility90Days: 6.1, price: 5.7 },
    { month: 'Aug', volatility30Days: 5.0, volatility60Days: 5.4, volatility90Days: 5.8, price: 5.3 },
    { month: 'Sep', volatility30Days: 5.4, volatility60Days: 5.7, volatility90Days: 6.0, price: 5.5 },
  ],
};


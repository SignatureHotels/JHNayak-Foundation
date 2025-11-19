export interface InsightsDataPoint {
  month: string;
  forex: number;
  hsi: number;
  peer: number;
  marketIndex: number;
}

export interface InsightsChartData {
  data: InsightsDataPoint[];
}

export const insightsChartData: InsightsChartData = {
  data: [
    { month: 'Jan', forex: 5.2, hsi: 6.1, peer: 5.8, marketIndex: 5.5 },
    { month: 'Feb', forex: 4.8, hsi: 5.9, peer: 5.6, marketIndex: 5.3 },
    { month: 'Mar', forex: 5.5, hsi: 6.3, peer: 6.0, marketIndex: 5.7 },
    { month: 'Apr', forex: 4.9, hsi: 5.8, peer: 5.5, marketIndex: 5.2 },
    { month: 'May', forex: 5.3, hsi: 6.0, peer: 5.7, marketIndex: 5.4 },
    { month: 'Jun', forex: 5.1, hsi: 5.9, peer: 5.6, marketIndex: 5.3 },
    { month: 'July', forex: 5.6, hsi: 6.2, peer: 5.9, marketIndex: 5.6 },
    { month: 'Aug', forex: 5.0, hsi: 6.0, peer: 5.7, marketIndex: 5.4 },
    { month: 'Sep', forex: 5.4, hsi: 6.1, peer: 5.8, marketIndex: 5.5 },
  ],
};


export interface SentimentDataPoint {
  month: string;
  sentimentScore: number;
  stockPrice: number;
}

export interface EPSEvent {
  month: string;
  type: 'low' | 'high';
  label: string;
  description: string;
  sentimentScore: number;
  stockPrice: number;
}

export interface SentimentChartData {
  data: SentimentDataPoint[];
  events: EPSEvent[];
}

export const sentimentChartData: SentimentChartData = {
  data: [
    { month: 'Jan', sentimentScore: 2.0, stockPrice: 123.0 },
    { month: 'Feb', sentimentScore: -0.5, stockPrice: 119.5 },
    { month: 'Mar', sentimentScore: 2.5, stockPrice: 124.2 },
    { month: 'Apr', sentimentScore: -0.8, stockPrice: 120.8 },
    { month: 'May', sentimentScore: 1.2, stockPrice: 121.5 },
    { month: 'Jun', sentimentScore: -0.3, stockPrice: 121.0 },
    { month: 'July', sentimentScore: 2.2, stockPrice: 123.5 },
    { month: 'Aug', sentimentScore: 0.5, stockPrice: 122.0 },
    { month: 'Sep', sentimentScore: 0.0, stockPrice: 121.2 },
  ],
  events: [
    {
      month: 'Feb',
      type: 'low',
      label: 'Low EPS',
      description: 'Decrease of 24% in stock.',
      sentimentScore: -0.5,
      stockPrice: 119.5,
    },
    {
      month: 'May',
      type: 'high',
      label: 'High EPS',
      description: 'Increase of 12% in stock.',
      sentimentScore: 1.2,
      stockPrice: 121.5,
    },
    {
      month: 'July',
      type: 'low',
      label: 'Low EPS',
      description: 'Decrease of 12% in stock.',
      sentimentScore: 0.5,
      stockPrice: 121.0,
    },
  ],
};


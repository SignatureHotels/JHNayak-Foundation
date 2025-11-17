export interface MetricData {
  label: string;
  value: string;
  change?: string;
}

export const userRevenueMetrics: MetricData[] = [
  {
    label: 'Total Value',
    value: '$4.3M',
  },
  {
    label: 'Daily P/L',
    value: '$312K',
    change: '14%↑',
  },
  {
    label: 'Your Revenue',
    value: '$1.75B',
    change: '08%↑',
  },
  {
    label: 'Sentiment',
    value: '0.14',
  },
];


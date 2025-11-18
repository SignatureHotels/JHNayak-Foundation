import { CorrelationData } from '../../utils/types';

export const correlationLabels = ['HSI', 'MDT', 'USD/HKD', 'USD/CNY'] as const;

// Correlation matrix data (4x4 grid) - matching image exactly
export const correlationHeatmapData: CorrelationData[] = [
  // HSI Row
  { row: 'HSI', column: 'HSI', value: 0.98 },
  { row: 'HSI', column: 'MDT', value: 0.5 },
  { row: 'HSI', column: 'USD/HKD', value: 0.25 },
  { row: 'HSI', column: 'USD/CNY', value: -0.25 },
  // MDT Row
  { row: 'MDT', column: 'HSI', value: -1.0 },
  { row: 'MDT', column: 'MDT', value: 0.67 },
  { row: 'MDT', column: 'USD/HKD', value: 0.23 },
  { row: 'MDT', column: 'USD/CNY', value: -0.65 },
  // USD/HKD Row
  { row: 'USD/HKD', column: 'HSI', value: 1.08 },
  { row: 'USD/HKD', column: 'MDT', value: -0.8 },
  { row: 'USD/HKD', column: 'USD/HKD', value: 0.54 },
  { row: 'USD/HKD', column: 'USD/CNY', value: -0.12 },
  // USD/CNY Row
  { row: 'USD/CNY', column: 'HSI', value: 0.23 },
  { row: 'USD/CNY', column: 'MDT', value: -0.78 },
  { row: 'USD/CNY', column: 'USD/HKD', value: 0.21 },
  { row: 'USD/CNY', column: 'USD/CNY', value: 0.12 },
];


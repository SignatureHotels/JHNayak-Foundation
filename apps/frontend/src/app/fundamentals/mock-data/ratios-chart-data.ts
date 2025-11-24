import { GroupedBarChartData } from '../utils/types';

export const ratiosChartData: GroupedBarChartData = {
  currentValue: 32.43,
  valueChange: 12,
  chartData: [
    { quarter: 'Q1', values: [52, 18] },
    { quarter: 'Q2', values: [28, 20] },
    { quarter: 'Q3', values: [12, 16] },
    { quarter: 'Q4', values: [50, 23] },
  ],
  years: {
    1: [
      { quarter: 'Q1', values: [52, 18] },
      { quarter: 'Q2', values: [28, 20] },
      { quarter: 'Q3', values: [12, 16] },
      { quarter: 'Q4', values: [50, 23] },
    ],
    2: [
      { quarter: 'Q1', values: [50, 17] },
      { quarter: 'Q2', values: [27, 19] },
      { quarter: 'Q3', values: [11, 15] },
      { quarter: 'Q4', values: [48, 22] },
    ],
    3: [
      { quarter: 'Q1', values: [48, 16] },
      { quarter: 'Q2', values: [26, 18] },
      { quarter: 'Q3', values: [10, 14] },
      { quarter: 'Q4', values: [46, 21] },
    ],
    4: [
      { quarter: 'Q1', values: [46, 15] },
      { quarter: 'Q2', values: [25, 17] },
      { quarter: 'Q3', values: [9, 13] },
      { quarter: 'Q4', values: [44, 20] },
    ],
    5: [
      { quarter: 'Q1', values: [44, 14] },
      { quarter: 'Q2', values: [24, 16] },
      { quarter: 'Q3', values: [8, 12] },
      { quarter: 'Q4', values: [42, 19] },
    ],
  },
};


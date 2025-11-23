import { GroupedBarChartData } from '../utils/types';

export const sharesOutstandingChartData: GroupedBarChartData = {
  currentValue: 32.43,
  valueChange: 12,
  chartData: [
    { quarter: 'Q1', values: [72, 50] },
    { quarter: 'Q2', values: [52, 60] },
    { quarter: 'Q3', values: [58, 62] },
    { quarter: 'Q4', values: [48, 58] },
  ],
  years: {
    1: [
      { quarter: 'Q1', values: [72, 50] },
      { quarter: 'Q2', values: [52, 60] },
      { quarter: 'Q3', values: [58, 62] },
      { quarter: 'Q4', values: [48, 58] },
    ],
    2: [
      { quarter: 'Q1', values: [68, 48] },
      { quarter: 'Q2', values: [50, 58] },
      { quarter: 'Q3', values: [55, 60] },
      { quarter: 'Q4', values: [46, 56] },
    ],
    3: [
      { quarter: 'Q1', values: [64, 46] },
      { quarter: 'Q2', values: [48, 56] },
      { quarter: 'Q3', values: [52, 58] },
      { quarter: 'Q4', values: [44, 54] },
    ],
    4: [
      { quarter: 'Q1', values: [60, 44] },
      { quarter: 'Q2', values: [46, 54] },
      { quarter: 'Q3', values: [49, 56] },
      { quarter: 'Q4', values: [42, 52] },
    ],
    5: [
      { quarter: 'Q1', values: [56, 42] },
      { quarter: 'Q2', values: [44, 52] },
      { quarter: 'Q3', values: [46, 54] },
      { quarter: 'Q4', values: [40, 50] },
    ],
  },
};


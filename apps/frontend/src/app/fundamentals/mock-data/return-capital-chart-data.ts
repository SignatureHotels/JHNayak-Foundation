import { GroupedBarChartData } from '../utils/types';

export const returnCapitalChartData: GroupedBarChartData = {
  currentValue: 32.43,
  valueChange: 12,
  chartData: [
    { quarter: 'Q1', values: [72, 50] },
    { quarter: 'Q2', values: [60, 55] },
    { quarter: 'Q3', values: [62, 58] },
    { quarter: 'Q4', values: [58, 52] },
  ],
  years: {
    1: [
      { quarter: 'Q1', values: [72, 50] },
      { quarter: 'Q2', values: [60, 55] },
      { quarter: 'Q3', values: [62, 58] },
      { quarter: 'Q4', values: [58, 52] },
    ],
    2: [
      { quarter: 'Q1', values: [68, 48] },
      { quarter: 'Q2', values: [57, 53] },
      { quarter: 'Q3', values: [59, 56] },
      { quarter: 'Q4', values: [55, 50] },
    ],
    3: [
      { quarter: 'Q1', values: [64, 46] },
      { quarter: 'Q2', values: [54, 51] },
      { quarter: 'Q3', values: [56, 54] },
      { quarter: 'Q4', values: [52, 48] },
    ],
    4: [
      { quarter: 'Q1', values: [60, 44] },
      { quarter: 'Q2', values: [51, 49] },
      { quarter: 'Q3', values: [53, 52] },
      { quarter: 'Q4', values: [49, 46] },
    ],
    5: [
      { quarter: 'Q1', values: [56, 42] },
      { quarter: 'Q2', values: [48, 47] },
      { quarter: 'Q3', values: [50, 50] },
      { quarter: 'Q4', values: [46, 44] },
    ],
  },
};


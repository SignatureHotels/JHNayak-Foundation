import {
  PortfolioValueData,
  PortfolioPeriodData,
  Period,
} from '../utils/types';

const generateChartData = (period: Period) => {
  const data = [];
  const now = new Date();
  let points = Math.floor(Math.random() * 16) + 10;

  switch (period) {
    case '1D':
      points = 24;
      for (let i = 0; i < points; i++) {
        const date = new Date(
          now.getTime() - (points - 1 - i) * 60 * 60 * 1000
        );
        const yValue = Math.floor(Math.random() * 100) + 100;
        data.push({
          x: `${date.getHours()}:00`,
          y: yValue,
          benchmark: yValue - (Math.random() * 20 - 10),
          event: Math.random() > 0.9,
        });
      }
      break;
    case '1W':
      points = 7;
      for (let i = 0; i < points; i++) {
        const date = new Date(
          now.getTime() - (points - 1 - i) * 24 * 60 * 60 * 1000
        );
        const yValue = Math.floor(Math.random() * 200) + 200;
        data.push({
          x: date.toLocaleDateString('en-US', { weekday: 'short' }),
          y: yValue,
          benchmark: yValue - (Math.random() * 40 - 20),
          event: Math.random() > 0.9,
        });
      }
      break;
    case '1M':
      points = 30;
      for (let i = 0; i < points; i++) {
        const date = new Date(
          now.getTime() - (points - 1 - i) * 24 * 60 * 60 * 1000
        );
        const yValue = Math.floor(Math.random() * 500) + 500;
        data.push({
          x: date.toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'short',
          }),
          y: yValue,
          benchmark: yValue - (Math.random() * 100 - 50),
          event: Math.random() > 0.8,
        });
      }
      break;
    case '1Y':
      points = 12;
      for (let i = 0; i < points; i++) {
        const date = new Date(
          now.getFullYear(),
          now.getMonth() - (points - 1 - i),
          1
        );
        const yValue = Math.floor(Math.random() * 1000) + 1000;
        data.push({
          x: date.toLocaleDateString('en-US', { month: 'short' }),
          y: yValue,
          benchmark: yValue - (Math.random() * 200 - 100),
          event: Math.random() > 0.8,
        });
      }
      break;
    case 'ALL':
    default:
      points = 5;
      for (let i = 0; i < points; i++) {
        const date = new Date(now.getFullYear() - (points - 1 - i), 0, 1);
        const yValue = Math.floor(Math.random() * 2000) + 2000;
        data.push({
          x: date.getFullYear().toString(),
          y: yValue,
          benchmark: yValue - (Math.random() * 400 - 200),
          event: Math.random() > 0.7,
        });
      }
      break;
  }
  return data;
};

const periods: Period[] = ['1D', '1W', '1M', '3M', '1Y', 'ALL'];

const generatePeriodData = (period: Period): PortfolioPeriodData => ({
  value: Math.floor(Math.random() * 100000) + 50000,
  change: Math.floor(Math.random() * 5000) - 2500,
  changePercentage: Math.random() * 5 - 2.5,
  chartData: generateChartData(period),
});

export const portfolioValueData: PortfolioValueData = periods.reduce(
  (acc, period) => {
    acc[period] = generatePeriodData(period);
    return acc;
  },
  {} as PortfolioValueData
);

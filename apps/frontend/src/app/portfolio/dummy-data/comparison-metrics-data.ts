import { ComparisonMetric } from '../utils/types';
import { formatNumber, formatPercentage } from '../../../utils';

export const comparisonMetrics: ComparisonMetric[] = [
  {
    key: 'ttmPE',
    label: 'TTM PE',
    format: (value) => {
      if (typeof value === 'number') {
        return formatNumber(value, 2);
      }
      return String(value);
    },
    industryAverage: 'MANY STOCKS TRADE AT 20-30',
  },
  {
    key: 'forwardPE',
    label: 'Forward PE',
    format: (value) => {
      if (typeof value === 'number') {
        return formatNumber(value, 2);
      }
      return String(value);
    },
    industryAverage: 'MANY STOCKS TRADE AT 18-24',
  },
  {
    key: 'twoYearForwardPE',
    label: '2 Year Forward PE',
    format: (value) => {
      if (typeof value === 'number') {
        return formatNumber(value, 2);
      }
      return String(value);
    },
    industryAverage: 'MANY STOCKS TRADE AT 18-24',
  },
  {
    key: 'ttmEPSGrowth',
    label: 'TTM EPS Growth',
    format: (value) => {
      if (typeof value === 'number') {
        return formatPercentage(value, 2);
      }
      return String(value);
    },
    industryAverage: 'MANY STOCKS TRADE AT 18-24',
  },
  {
    key: 'currentYrExpEPSGrowth',
    label: 'Current Yr Exp EPS Growth',
    format: (value) => {
      if (typeof value === 'number') {
        return formatPercentage(value, 2);
      }
      return String(value);
    },
    industryAverage: 'MANY STOCKS TRADE AT 18-24',
  },
  {
    key: 'nextYearEPSGrowth',
    label: 'Next Year EPS Growth',
    format: (value) => {
      if (typeof value === 'number') {
        return formatPercentage(value, 2);
      }
      return String(value);
    },
    industryAverage: 'MANY STOCKS TRADE AT 0.8-1.2',
  },
  {
    key: 'ttmRevenueGrowth',
    label: 'TTM Revenue Growth',
    format: (value) => {
      if (typeof value === 'number') {
        return formatPercentage(value, 2);
      }
      return String(value);
    },
    industryAverage: 'MANY STOCKS TRADE AT 0.8-1.2',
  },
  {
    key: 'currentYrExpRevGrowth',
    label: 'Current Yr Exp Rev Growth',
    format: (value) => {
      if (typeof value === 'number') {
        return formatPercentage(value, 2);
      }
      return String(value);
    },
    industryAverage: 'MANY STOCKS TRADE AT 0.8-1.2',
  },
  {
    key: 'nextYearRevenueGrowth',
    label: 'Next Year Revenue Growth',
    format: (value) => {
      if (typeof value === 'number') {
        return formatPercentage(value, 2);
      }
      return String(value);
    },
    industryAverage: 'MANY STOCKS TRADE AT 0.8-1.2',
  },
  {
    key: 'grossMargin',
    label: 'Gross Margin',
    format: (value) => {
      if (typeof value === 'number') {
        return formatPercentage(value, 2);
      }
      return String(value);
    },
    industryAverage: 'MANY STOCKS TRADE AT 4.5-7.5',
  },
  {
    key: 'netMargin',
    label: 'Net Margin',
    format: (value) => {
      if (typeof value === 'number') {
        return formatPercentage(value, 2);
      }
      return String(value);
    },
    industryAverage: 'MANY STOCKS TRADE AT 4.5-7.5',
  },
];


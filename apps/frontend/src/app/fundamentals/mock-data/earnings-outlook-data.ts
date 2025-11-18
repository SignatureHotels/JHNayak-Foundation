import { EarningsOutlookData } from '../utils/types';

export const earningsOutlookData: EarningsOutlookData = {
  peRatio: {
    currentQtr: {
      period: 'Current Qtr. (Dec 2023)',
      numberOfEstimates: 8,
      avgEstimate: 0.22,
      lowEstimate: 0.18,
      highEstimate: 0.25,
    },
    currentYear: {
      period: 'Current Year',
      numberOfEstimates: 12,
      avgEstimate: 0.98,
      lowEstimate: 0.89,
      highEstimate: 1.1,
    },
    nextYear: {
      period: 'Next Year',
      numberOfEstimates: 15,
      avgEstimate: 1.12,
      lowEstimate: 1.07,
      highEstimate: 1.23,
    },
  },
  sales: {
    currentQtr: {
      period: 'Current Qtr. (Dec 2023)',
      numberOfEstimates: 10,
      avgEstimate: 2.5,
      lowEstimate: 2.3,
      highEstimate: 2.7,
    },
    currentYear: {
      period: 'Current Year',
      numberOfEstimates: 14,
      avgEstimate: 10.5,
      lowEstimate: 10.0,
      highEstimate: 11.0,
    },
    nextYear: {
      period: 'Next Year',
      numberOfEstimates: 16,
      avgEstimate: 12.0,
      lowEstimate: 11.5,
      highEstimate: 12.5,
    },
  },
};


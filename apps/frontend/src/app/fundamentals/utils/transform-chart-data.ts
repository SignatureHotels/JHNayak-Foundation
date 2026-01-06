import {
  PriceChartData,
  BarChartData,
  GroupedBarChartData,
  StackedBarChartData,
} from './types';

// Export transformation functions from separate files
export { transformValuationChartData } from './valuation-transform-chart-data';
export { transformPriceChartData } from './price-transform-chart-data';
export { transformNetIncomeChartData } from './net-income-transform-chart-data';
export { transformEpsChartData } from './eps-transform-chart-data';
export { transformRevenueChartData } from './revenue-transform-chart-data';
export { transformEbitdaChartData } from './ebitda-transform-chart-data';
export { transformReturnOfCapitalChartData } from './return-capital-transform-chart-data';
export { transformSharesOutstandingChartData } from './shares-outstanding-transform-chart-data';
export { transformCashDebtChartData } from './cash-debt-transform-chart-data';
export { transformRatiosChartData } from './ratios-transform-chart-data';
export { transformFreeCashFlowChartData } from './free-cash-flow-transform-chart-data';
export { transformPriceToEarningChartData } from './price-to-earning-transform-chart-data';
export { transformRevenueBySegmentChartData } from './revenue-by-segment-transform-chart-data';
export { transformDividendChartData } from './dividend-transform-chart-data';

/**
 * Filters StackedBarChartData by year range (e.g., last 1-5 years)
 * @param chartData - The chart data to filter
 * @param yearRange - Number of years to show
 */
export const filterStackedBarChartDataByYearRange = (
  chartData: StackedBarChartData,
  yearRange: number
): StackedBarChartData => {
  if (!chartData || !chartData.chartData || chartData.chartData.length === 0) {
    return chartData;
  }

  // Helper to extract year
  const getYear = (label: string): number | null => {
    if (label === 'TTM') return new Date().getFullYear();
    const quarterMatch = label.match(/^(\d{4})-Q\d+$/);
    const yearMatch = label.match(/^(\d{4})$/);
    if (quarterMatch) return parseInt(quarterMatch[1], 10);
    if (yearMatch) return parseInt(yearMatch[1], 10);
    return null;
  };

  const years = chartData.chartData
    .map((d) => getYear(d.month))
    .filter((y): y is number => y !== null);

  const maxYear = years.length > 0 ? Math.max(...years) : new Date().getFullYear();
  const cutoffYear = maxYear - yearRange + 1;

  const filteredDataPoints = chartData.chartData.filter((point) => {
    if (point.month === 'TTM') return true;
    const year = getYear(point.month);
    if (year === null) return true;
    return year >= cutoffYear;
  });

  if (filteredDataPoints.length === 0) {
    return chartData;
  }

  return {
    ...chartData,
    chartData: filteredDataPoints,
  };
};

/**
 * Filters PriceChartData by year range (e.g., last 1, 2, 3, 4, or 5 years)
 * @param chartData - The chart data to filter
 * @param yearRange - Number of years to show (1, 2, 3, 4, or 5)
 * @returns Filtered chart data with recalculated currentPrice and priceChange
 */
export const filterChartDataByYearRange = (
  chartData: PriceChartData,
  yearRange: number
): PriceChartData => {
  if (!chartData || !chartData.chartData || chartData.chartData.length === 0) {
    return chartData;
  }

  // Helper to extract year
  const getYear = (label: string): number | null => {
    if (label === 'TTM') return new Date().getFullYear();
    const quarterMatch1 = label.match(/^(\d{4})-Q\d+$/);
    const quarterMatch2 = label.match(/Q\d+\s+(\d{4})/);
    const yearMatch = label.match(/^(\d{4})$/);

    if (quarterMatch1) return parseInt(quarterMatch1[1], 10);
    if (quarterMatch2) return parseInt(quarterMatch2[1], 10);
    if (yearMatch) return parseInt(yearMatch[1], 10);
    return null;
  };

  const years = chartData.chartData
    .map((d) => getYear(d.month))
    .filter((y): y is number => y !== null);

  const maxYear = years.length > 0 ? Math.max(...years) : new Date().getFullYear();
  const cutoffYear = maxYear - yearRange + 1;

  // Filter chart data points based on period label
  const filteredDataPoints = chartData.chartData.filter((point) => {
    if (point.month === 'TTM') return true;
    const year = getYear(point.month);
    if (year === null) return true;
    return year >= cutoffYear;
  });

  if (filteredDataPoints.length === 0) {
    return chartData;
  }

  // Recalculate currentPrice and priceChange based on filtered data
  const currentPrice =
    filteredDataPoints.length > 0
      ? (typeof filteredDataPoints[filteredDataPoints.length - 1].price === 'number'
        ? filteredDataPoints[filteredDataPoints.length - 1].price
        : parseFloat(String(filteredDataPoints[filteredDataPoints.length - 1].price)) || 0)
      : chartData.currentPrice;

  const priceChange =
    filteredDataPoints.length > 1
      ? (() => {
        const previousPrice =
          typeof filteredDataPoints[filteredDataPoints.length - 2].price === 'number'
            ? filteredDataPoints[filteredDataPoints.length - 2].price
            : parseFloat(String(filteredDataPoints[filteredDataPoints.length - 2].price)) || 0;
        return previousPrice !== 0
          ? ((currentPrice - previousPrice) / previousPrice) * 100
          : 0;
      })()
      : 0;

  return {
    currentPrice,
    priceChange,
    chartData: filteredDataPoints,
    years: chartData.years, // Preserve years structure if it exists
  };
};

/**
 * Filters BarChartData by year range (e.g., last 1, 2, 3, 4, or 5 years)
 * @param chartData - The chart data to filter
 * @param yearRange - Number of years to show (1, 2, 3, 4, or 5)
 * @returns Filtered chart data with recalculated currentValue and valueChange
 */
export const filterBarChartDataByYearRange = (
  chartData: BarChartData,
  yearRange: number
): BarChartData => {
  if (!chartData || !chartData.chartData || chartData.chartData.length === 0) {
    return chartData;
  }

  // Helper to extract year
  const getYear = (label: string): number | null => {
    if (label === 'TTM') return new Date().getFullYear();
    const quarterMatch = label.match(/^(\d{4})-Q\d+$/);
    const yearMatch = label.match(/^(\d{4})$/);
    if (quarterMatch) return parseInt(quarterMatch[1], 10);
    if (yearMatch) return parseInt(yearMatch[1], 10);
    return null;
  };

  const years = chartData.chartData
    .map((d) => getYear(d.quarter))
    .filter((y): y is number => y !== null);

  const maxYear = years.length > 0 ? Math.max(...years) : new Date().getFullYear();
  const cutoffYear = maxYear - yearRange + 1;

  // Filter chart data points based on quarter label
  const filteredDataPoints = chartData.chartData.filter((point) => {
    if (point.quarter === 'TTM') return true;
    const year = getYear(point.quarter);
    if (year === null) return true;
    return year >= cutoffYear;
  });

  if (filteredDataPoints.length === 0) {
    return chartData;
  }

  // Recalculate currentValue and valueChange based on filtered data
  // Recalculate currentValue and valueChange based on filtered data
  const currentValue =
    filteredDataPoints.length > 0
      ? (typeof filteredDataPoints[filteredDataPoints.length - 1].value === 'number'
        ? (filteredDataPoints[filteredDataPoints.length - 1].value as number)
        : typeof filteredDataPoints[filteredDataPoints.length - 1].revenue === 'number'
          ? (filteredDataPoints[filteredDataPoints.length - 1].revenue as number)
          : parseFloat(String(filteredDataPoints[filteredDataPoints.length - 1].value ?? filteredDataPoints[filteredDataPoints.length - 1].revenue)) || 0)
      : chartData.currentValue;

  const valueChange =
    filteredDataPoints.length > 1
      ? (() => {
        const previousPoint = filteredDataPoints[filteredDataPoints.length - 2];
        const previousValue =
          typeof previousPoint.value === 'number'
            ? previousPoint.value
            : typeof previousPoint.revenue === 'number'
              ? previousPoint.revenue
              : parseFloat(String(previousPoint.value ?? previousPoint.revenue)) || 0;

        return previousValue !== 0
          ? ((currentValue - previousValue) / previousValue) * 100
          : 0;
      })()
      : 0;

  return {
    currentValue,
    valueChange,
    chartData: filteredDataPoints,
    years: chartData.years, // Preserve years structure if it exists
  };
};

/**
 * Filters GroupedBarChartData by year range (e.g., last 1-5 years)
 * @param chartData - The chart data to filter
 * @param yearRange - Number of years to show
 */
export const filterGroupedBarChartDataByYearRange = (
  chartData: GroupedBarChartData,
  yearRange: number
): GroupedBarChartData => {
  if (!chartData || !chartData.chartData || chartData.chartData.length === 0) {
    return chartData;
  }

  // Helper to extract year
  const getYear = (label: string): number | null => {
    if (label === 'TTM') return new Date().getFullYear();
    const quarterMatch = label.match(/^(\d{4})-Q\d+$/);
    const quarterMatch2 = label.match(/^Q\d+-(\d{4})$/);
    const yearMatch = label.match(/^(\d{4})$/);

    if (quarterMatch) return parseInt(quarterMatch[1], 10);
    if (quarterMatch2) return parseInt(quarterMatch2[1], 10);
    if (yearMatch) return parseInt(yearMatch[1], 10);
    return null;
  };

  const years = chartData.chartData
    .map((d) => getYear(d.quarter))
    .filter((y): y is number => y !== null);

  const maxYear = years.length > 0 ? Math.max(...years) : new Date().getFullYear();
  const cutoffYear = maxYear - yearRange + 1;

  const filteredDataPoints = chartData.chartData.filter((point) => {
    if (point.quarter === 'TTM') return true;
    const year = getYear(point.quarter);
    if (year === null) return true;
    return year >= cutoffYear;
  });

  if (filteredDataPoints.length === 0) {
    return chartData;
  }

  const currentValue =
    filteredDataPoints.length > 0
      ? filteredDataPoints[filteredDataPoints.length - 1].values[0] || 0
      : chartData.currentValue;

  const valueChange =
    filteredDataPoints.length > 1
      ? (() => {
        const previousValue =
          filteredDataPoints[filteredDataPoints.length - 2].values[0] || 0;
        return previousValue !== 0
          ? ((currentValue - previousValue) / previousValue) * 100
          : 0;
      })()
      : 0;

  return {
    currentValue,
    valueChange,
    chartData: filteredDataPoints,
    years: chartData.years,
  };
};


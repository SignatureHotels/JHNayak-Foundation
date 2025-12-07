import { PriceChartData, BarChartData } from './types';

// Export transformation functions from separate files
export { transformValuationChartData } from './valuation-transform-chart-data';
export { transformPriceChartData } from './price-transform-chart-data';
export { transformNetIncomeChartData } from './net-income-transform-chart-data';
export { transformEpsChartData } from './eps-transform-chart-data';
export { transformRevenueChartData } from './revenue-transform-chart-data';
export { transformEbitdaChartData } from './ebitda-transform-chart-data';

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

  // Calculate cutoff year (current year - yearRange)
  const currentYear = new Date().getFullYear();
  const cutoffYear = currentYear - yearRange;

  // Filter chart data points based on period label
  const filteredDataPoints = chartData.chartData.filter((point) => {
    // Parse period label to extract year
    // Handle formats: "2024-Q2", "2024", "TTM"
    let year: number | null = null;

    if (point.month === 'TTM') {
      // TTM is always included (most recent data)
      return true;
    }

    // Try to parse quarter format: "2024-Q2" or "Q4 2020"
    const quarterMatch1 = point.month.match(/^(\d{4})-Q\d+$/); // "2024-Q2" format
    const quarterMatch2 = point.month.match(/Q\d+\s+(\d{4})/); // "Q4 2020" format
    if (quarterMatch1) {
      year = parseInt(quarterMatch1[1], 10);
    } else if (quarterMatch2) {
      year = parseInt(quarterMatch2[1], 10);
    } else {
      // Try to parse year format: "2024" or "2023"
      const yearMatch = point.month.match(/^(\d{4})$/);
      if (yearMatch) {
        year = parseInt(yearMatch[1], 10);
      }
    }

    if (year === null) {
      // If we can't parse, include it (better to show than hide)
      if (process.env.NODE_ENV === 'development') {
        console.warn('filterChartDataByYearRange: Could not parse year from period label', {
          periodLabel: point.month,
        });
      }
      return true;
    }

    // Include if year is >= cutoff year
    return year >= cutoffYear;
  });

  if (filteredDataPoints.length === 0) {
    // If no data after filtering, return original data to avoid empty chart
    if (process.env.NODE_ENV === 'development') {
      console.warn('filterChartDataByYearRange: No data after filtering, returning original data', {
        yearRange,
        cutoffYear,
        originalDataLength: chartData.chartData.length,
      });
    }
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

  // Calculate cutoff year (current year - yearRange)
  const currentYear = new Date().getFullYear();
  const cutoffYear = currentYear - yearRange;

  // Filter chart data points based on quarter label
  const filteredDataPoints = chartData.chartData.filter((point) => {
    // Parse quarter label to extract year
    // Handle formats: "2024-Q1", "2024", "TTM"
    let year: number | null = null;

    if (point.quarter === 'TTM') {
      // TTM is always included (most recent data)
      return true;
    }

    // Try to parse quarter format: "2024-Q1"
    const quarterMatch = point.quarter.match(/^(\d{4})-Q\d+$/);
    if (quarterMatch) {
      year = parseInt(quarterMatch[1], 10);
    } else {
      // Try to parse year format: "2024" or "2023"
      const yearMatch = point.quarter.match(/^(\d{4})$/);
      if (yearMatch) {
        year = parseInt(yearMatch[1], 10);
      }
    }

    if (year === null) {
      // If we can't parse, include it (better to show than hide)
      if (process.env.NODE_ENV === 'development') {
        console.warn('filterBarChartDataByYearRange: Could not parse year from quarter label', {
          quarterLabel: point.quarter,
        });
      }
      return true;
    }

    // Include if year is >= cutoff year
    return year >= cutoffYear;
  });

  if (filteredDataPoints.length === 0) {
    // If no data after filtering, return original data to avoid empty chart
    if (process.env.NODE_ENV === 'development') {
      console.warn('filterBarChartDataByYearRange: No data after filtering, returning original data', {
        yearRange,
        cutoffYear,
        originalDataLength: chartData.chartData.length,
      });
    }
    return chartData;
  }

  // Recalculate currentValue and valueChange based on filtered data
  const currentValue =
    filteredDataPoints.length > 0
      ? (typeof filteredDataPoints[filteredDataPoints.length - 1].revenue === 'number'
          ? filteredDataPoints[filteredDataPoints.length - 1].revenue
          : parseFloat(String(filteredDataPoints[filteredDataPoints.length - 1].revenue)) || 0)
      : chartData.currentValue;

  const valueChange =
    filteredDataPoints.length > 1
      ? (() => {
          const previousValue =
            typeof filteredDataPoints[filteredDataPoints.length - 2].revenue === 'number'
              ? filteredDataPoints[filteredDataPoints.length - 2].revenue
              : parseFloat(String(filteredDataPoints[filteredDataPoints.length - 2].revenue)) || 0;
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


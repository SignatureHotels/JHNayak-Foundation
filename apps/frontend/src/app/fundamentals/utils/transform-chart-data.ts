import { PriceChartData } from './types';

// Export transformation functions from separate files
export { transformValuationChartData } from './valuation-transform-chart-data';
export { transformPriceChartData } from './price-transform-chart-data';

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
    // For example, if yearRange is 2 and currentYear is 2025, cutoffYear is 2023
    // So include 2023, 2024, 2025
    const shouldInclude = year >= cutoffYear;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`  Period "${point.month}" (year: ${year}) ${shouldInclude ? '✅ INCLUDED' : '❌ EXCLUDED'} (cutoff: ${cutoffYear})`);
    }
    
    return shouldInclude;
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

  if (process.env.NODE_ENV === 'development') {
    console.log('📅 Year Range Filter Applied:', {
      yearRange,
      cutoffYear,
      currentYear: new Date().getFullYear(),
      originalDataLength: chartData.chartData.length,
      filteredDataLength: filteredDataPoints.length,
      originalPeriods: chartData.chartData.map((p) => p.month),
      filteredPeriods: filteredDataPoints.map((p) => p.month),
      removedPeriods: chartData.chartData
        .filter((p) => !filteredDataPoints.includes(p))
        .map((p) => p.month),
    });
  }

  return {
    currentPrice,
    priceChange,
    chartData: filteredDataPoints,
    years: chartData.years, // Preserve years structure if it exists
  };
};


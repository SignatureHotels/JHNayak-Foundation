import { PortfolioBenchmarkDrawdownValueTrend, PortfolioStocksEvents } from '@ef-workspace/shared-utility';
import {
  PortfolioPeriodData,
  PortfolioChartDataPoint,
} from '../utils/types';
import { formatDate } from '../../../utils';

/**
 * Transforms API data (PortfolioBenchmarkDrawdownValueTrend) to chart format
 * Uses API types directly - only performs chart-specific formatting
 */
export const transformBenchmarkDataTo90Days = (
  apiData: PortfolioBenchmarkDrawdownValueTrend[],
  eventsData?: PortfolioStocksEvents[],
  selectedBenchmark?: string
): PortfolioChartDataPoint[] => {
  if (!apiData || apiData.length === 0) {
    return [];
  }

  // Get all valid data points with dates
  const validData = apiData.filter((item) => {
    if (!item.valuation_date) {
      return false;
    }
    const itemDate = new Date(item.valuation_date);
    return !isNaN(itemDate.getTime());
  });

  if (validData.length === 0) {
    return [];
  }

  // Sort by date to find the most recent data
  validData.sort((a, b) => {
    const dateA = a.valuation_date ? new Date(a.valuation_date).getTime() : 0;
    const dateB = b.valuation_date ? new Date(b.valuation_date).getTime() : 0;
    return dateB - dateA; // Most recent first
  });

  // Get the most recent date as reference
  const firstItem = validData[0];
  if (!firstItem || !firstItem.valuation_date) {
    return [];
  }

  const mostRecentDate = new Date(firstItem.valuation_date);
  mostRecentDate.setHours(0, 0, 0, 0);

  // Calculate 90 days before the most recent date
  const ninetyDaysAgo = new Date(mostRecentDate);
  ninetyDaysAgo.setDate(mostRecentDate.getDate() - 90);

  // Filter data by last 90 days from the most recent date
  const filteredData = validData.filter((item) => {
    if (!item.valuation_date) {
      return false;
    }
    const itemDate = new Date(item.valuation_date);
    itemDate.setHours(0, 0, 0, 0);
    return itemDate >= ninetyDaysAgo;
  });

  // Group by date (normalize to start of day)
  const dataByDate = new Map<string, PortfolioBenchmarkDrawdownValueTrend[]>();
  filteredData.forEach((item) => {
    if (!item.valuation_date) {
      return;
    }
    const itemDate = new Date(item.valuation_date);
    itemDate.setHours(0, 0, 0, 0);
    const dateKey = itemDate.toISOString().split('T')[0];
    if (!dataByDate.has(dateKey)) {
      dataByDate.set(dateKey, []);
    }
    const dateArray = dataByDate.get(dateKey);
    if (dateArray) {
      dateArray.push(item);
    }
  });

  // Determine which benchmark to use
  // Priority: S&P 500 > first alphabetically
  let benchmarkToUse = selectedBenchmark;
  if (!benchmarkToUse) {
    const allBenchmarks = Array.from(
      new Set(filteredData.map((item) => item.benchmark_name).filter(Boolean))
    ).filter((name): name is string => !!name);
    // Prefer S&P 500 if available, otherwise first alphabetically
    const sp500Index = allBenchmarks.findIndex(
      (name) => name && (name.toLowerCase().includes('s&p') || name.toLowerCase().includes('sp'))
    );
    if (sp500Index >= 0 && allBenchmarks[sp500Index]) {
      benchmarkToUse = allBenchmarks[sp500Index];
    } else {
      benchmarkToUse = allBenchmarks.sort()[0] || '';
    }
  }

  // Transform to chart data points using API types directly
  const chartData: Array<PortfolioChartDataPoint & { dateTimestamp: number }> = [];
  const sortedDates = Array.from(dataByDate.keys()).sort();

  let basePortfolioValue: number | undefined;
  let baseBenchmarkValue: number | undefined;

  sortedDates.forEach((dateKey) => {
    const itemsForDate = dataByDate.get(dateKey);
    if (!itemsForDate || itemsForDate.length === 0) {
      return;
    }

    // Get portfolio value from API data directly (should be same for all benchmarks on same date)
    // Use the first item's portfolio value as it should be consistent
    const portfolioValueRaw = itemsForDate[0]?.portfolio_value_usd;
    const portfolioValue = portfolioValueRaw !== undefined && portfolioValueRaw !== null
      ? Number(portfolioValueRaw)
      : undefined;

    if (portfolioValue === undefined || portfolioValue === null || isNaN(portfolioValue)) {
      return; // Skip invalid data points
    }

    // Collect all benchmarks for this date
    const benchmarks: Record<string, number> = {};
    itemsForDate.forEach((item) => {
      if (
        item.benchmark_name &&
        item.benchmark_value_usd !== undefined &&
        item.benchmark_value_usd !== null
      ) {
        benchmarks[item.benchmark_name] = Number(item.benchmark_value_usd);
      }
    });

    // Determine drawdown (prioritize S&P 500 or fallback to first)
    // Drawdown seems to vary by benchmark row, so picking a consistent one is important
    const sp500Item = itemsForDate.find(
      (item) => item.benchmark_name && (item.benchmark_name.toLowerCase().includes('s&p') || item.benchmark_name.toLowerCase().includes('sp'))
    );
    const drawdownItem = sp500Item || itemsForDate[0];

    // Get drawdown value from API data directly
    const drawdownValueRaw = drawdownItem?.drawdown_value_usd;
    const drawdownValue = drawdownValueRaw !== undefined && drawdownValueRaw !== null
      ? Number(drawdownValueRaw)
      : undefined;

    // Format date for 90-day view (MMM d format like "Aug 15", "Sep 12")
    const date = new Date(dateKey);
    if (isNaN(date.getTime())) {
      return; // Skip invalid dates
    }
    const formattedDate = formatDate(date, 'MMM d');

    // Check if there's an event on this date using API data directly
    const eventsForDate: Array<{ ticker: string; event_type: string; event_description: string }> = [];
    if (eventsData && eventsData.length > 0) {
      const eventDate = new Date(dateKey);
      eventDate.setHours(0, 0, 0, 0);

      eventsData.forEach((eventItem: PortfolioStocksEvents) => {
        if (!eventItem.event_time) return;
        const itemEventTime = new Date(eventItem.event_time);
        itemEventTime.setHours(0, 0, 0, 0);

        if (itemEventTime.getTime() === eventDate.getTime() && eventItem.events) {
          eventItem.events.forEach((evt: any) => {
            eventsForDate.push({
              ticker: evt.ticker,
              event_type: evt.event_type,
              event_description: evt.event_description
            });
          });
        }
      });
    }

    const hasEvent = eventsForDate.length > 0;

    chartData.push({
      x: formattedDate,
      y: portfolioValue,
      benchmarks,
      drawdown: drawdownValue !== undefined && drawdownValue !== null && !isNaN(drawdownValue)
        ? drawdownValue
        : undefined,
      event: hasEvent,
      eventsList: eventsForDate,
      dateTimestamp: date.getTime(), // Store timestamp for sorting
    });
  });

  // Sort by actual date timestamp to ensure proper chronological order
  chartData.sort((a, b) => a.dateTimestamp - b.dateTimestamp);

  // Remove the temporary timestamp property before returning
  return chartData.map(({ dateTimestamp, ...rest }) => rest);
};


/**
 * Calculates period summary data (value, change, changePercentage)
 */
export const calculatePeriodData = (
  chartData: PortfolioChartDataPoint[]
): Omit<PortfolioPeriodData, 'chartData'> => {
  if (chartData.length === 0) {
    return {
      value: 0,
      change: 0,
      changePercentage: 0,
    };
  }

  const firstValue = chartData[0].y;
  const lastValue = chartData[chartData.length - 1].y;
  const change = lastValue - firstValue;
  const changePercentage = firstValue !== 0 ? (change / firstValue) * 100 : 0;

  return {
    value: lastValue,
    change,
    changePercentage,
  };
};

/**
 * Transforms API data into chart format for 90 days view
 * Uses API types directly - only performs chart-specific formatting
 */
export const transformTo90DaysChartData = (
  apiData: PortfolioBenchmarkDrawdownValueTrend[],
  eventsData?: PortfolioStocksEvents[],
  selectedBenchmark?: string
): PortfolioChartDataPoint[] => {
  return transformBenchmarkDataTo90Days(apiData, eventsData, selectedBenchmark);
};


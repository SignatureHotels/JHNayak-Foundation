import { StocksPriceTrendAnalysis } from '@ef-workspace/shared-utility';
import { PriceChartData, PriceChartDataPoint } from './types';
import {
  FilterPeriod,
  matchesPeriodFilter,
} from './period-mapping';

/**
 * Transforms price trend analysis API data to PriceChartData format
 * Filters by selected period and aggregates data accordingly
 * Handles period_label formats: "Q4 2020" (Quarterly), "2024" (Annual), "Nov 2021" (Monthly)
 */
export const transformPriceChartData = (
  apiData: StocksPriceTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod
): PriceChartData | null => {
  if (!apiData || apiData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformPriceChartData: No API data provided');
    }
    return null;
  }

  // Filter data by selected period
  const filteredData = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filteredData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformPriceChartData: No data matches period filter', {
        selectedPeriod,
        totalApiData: apiData.length,
        periodTypes: [...new Set(apiData.map(d => d.period_type))],
      });
    }
    return null;
  }

  // TTM: Use period_label directly
  if (selectedPeriod === 'Quarterly (TTM)') {
    const ttmData = filteredData.find((item) => item.period_label === 'TTM');
    if (!ttmData) return null;

    const price =
      typeof ttmData.price === 'number'
        ? ttmData.price
        : parseFloat(String(ttmData.price || 0)) || 0;

    return {
      currentPrice: price,
      priceChange: 0,
      chartData: [{ month: 'TTM', price }],
    };
  }

  // Quarterly: Use pre-aggregated quarterly data (period_label format: "Q4 2020", "Q1 2021")
  if (selectedPeriod === 'Quarterly') {
    const priceData = filteredData.filter((item) => item.metric_type === 'Price');

    if (priceData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformPriceChartData: No Price metric found for Quarterly', {
          availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
        });
      }
      return null;
    }

    // Group by period_label and take latest by captured_date
    const quarterGroups = new Map<string, StocksPriceTrendAnalysis[]>();
    priceData.forEach((item) => {
      const key = item.period_label || '';
      if (!quarterGroups.has(key)) {
        quarterGroups.set(key, []);
      }
      quarterGroups.get(key)?.push(item);
    });

    const parseQuarter = (label: string): { year: number; quarter: number } => {
      const match = label.match(/Q(\d+)\s+(\d{4})/);
      return match
        ? { year: parseInt(match[2], 10), quarter: parseInt(match[1], 10) }
        : { year: 0, quarter: 0 };
    };

    const chartData: PriceChartDataPoint[] = Array.from(quarterGroups.entries())
      .map(([periodLabel, items]) => {
        const latest = items.sort(
          (a, b) =>
            new Date(b.captured_date || '').getTime() -
            new Date(a.captured_date || '').getTime()
        )[0];
        const price =
          typeof latest.price === 'number'
            ? latest.price
            : parseFloat(String(latest.price || 0)) || 0;
        return { month: periodLabel, price };
      })
      .sort((a, b) => {
        const aParsed = parseQuarter(a.month);
        const bParsed = parseQuarter(b.month);
        return aParsed.year !== bParsed.year
          ? aParsed.year - bParsed.year
          : aParsed.quarter - bParsed.quarter;
      })
      .filter((point) => {
        const currentYear = new Date().getFullYear();
        const cutoffYear = currentYear - 5;
        const match = point.month.match(/Q\d+\s+(\d{4})/);
        const year = match ? parseInt(match[1], 10) : null;
        return year !== null && year >= cutoffYear;
      });

    if (chartData.length === 0) return null;

    const currentPrice =
      typeof chartData[chartData.length - 1].price === 'number'
        ? chartData[chartData.length - 1].price
        : parseFloat(String(chartData[chartData.length - 1].price)) || 0;

    const priceChange =
      chartData.length > 1
        ? (() => {
            const previousPrice =
              typeof chartData[chartData.length - 2].price === 'number'
                ? chartData[chartData.length - 2].price
                : parseFloat(String(chartData[chartData.length - 2].price)) || 0;
            return previousPrice !== 0
              ? ((currentPrice - previousPrice) / previousPrice) * 100
              : 0;
          })()
        : 0;

    return { currentPrice, priceChange, chartData };
  }

  // Annually: Use pre-aggregated annual data (period_label format: "2024", "2023")
  if (selectedPeriod === 'Annually') {
    const priceData = filteredData.filter((item) => item.metric_type === 'Price');

    if (priceData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformPriceChartData: No Price metric found for Annually', {
          availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
        });
      }
      return null;
    }

    // Group by period_label and take latest by captured_date
    const yearGroups = new Map<string, StocksPriceTrendAnalysis[]>();
    priceData.forEach((item) => {
      const key = item.period_label || '';
      if (!yearGroups.has(key)) {
        yearGroups.set(key, []);
      }
      yearGroups.get(key)?.push(item);
    });

    const chartData: PriceChartDataPoint[] = Array.from(yearGroups.entries())
      .map(([periodLabel, items]) => {
        const latest = items.sort(
          (a, b) =>
            new Date(b.captured_date || '').getTime() -
            new Date(a.captured_date || '').getTime()
        )[0];
        const price =
          typeof latest.price === 'number'
            ? latest.price
            : parseFloat(String(latest.price || 0)) || 0;
        return { month: periodLabel, price };
      })
      .sort((a, b) => parseInt(a.month) - parseInt(b.month))
      .filter((point) => {
        const currentYear = new Date().getFullYear();
        const cutoffYear = currentYear - 5;
        const year = parseInt(point.month);
        return !isNaN(year) && year >= cutoffYear;
      });

    if (chartData.length === 0) return null;

    const currentPrice =
      typeof chartData[chartData.length - 1].price === 'number'
        ? chartData[chartData.length - 1].price
        : parseFloat(String(chartData[chartData.length - 1].price)) || 0;

    const priceChange =
      chartData.length > 1
        ? (() => {
            const previousPrice =
              typeof chartData[chartData.length - 2].price === 'number'
                ? chartData[chartData.length - 2].price
                : parseFloat(String(chartData[chartData.length - 2].price)) || 0;
            return previousPrice !== 0
              ? ((currentPrice - previousPrice) / previousPrice) * 100
              : 0;
          })()
        : 0;

    return { currentPrice, priceChange, chartData };
  }

  return null;
};


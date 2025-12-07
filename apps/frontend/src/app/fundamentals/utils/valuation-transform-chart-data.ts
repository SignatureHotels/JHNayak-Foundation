import { StocksValuationTrendAnalysis } from '@ef-workspace/shared-utility';
import { PriceChartData, PriceChartDataPoint } from './types';
import {
  FilterPeriod,
  matchesPeriodFilter,
} from './period-mapping';

/**
 * Transforms valuation trend analysis API data to PriceChartData format
 * Filters by selected period and aggregates data accordingly
 */
export const transformValuationChartData = (
  apiData: StocksValuationTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod
): PriceChartData | null => {
  if (!apiData || apiData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformValuationChartData: No API data provided');
    }
    return null;
  }

  // Filter data by selected period
  const filteredData = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filteredData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformValuationChartData: No data matches period filter', {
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

    const valuation =
      typeof ttmData.valuation === 'number'
        ? ttmData.valuation
        : parseFloat(String(ttmData.valuation || 0)) || 0;

    return {
      currentPrice: valuation,
      priceChange: 0,
      chartData: [{ month: 'TTM', price: valuation }],
    };
  }

  // Quarterly: Use pre-aggregated quarterly data (period_label format: "2024-Q4", "2025-Q1")
  // Strategy: Filter for Valuation metric first, fallback to Market Cap if not available
  if (selectedPeriod === 'Quarterly') {
    let valuationData = filteredData.filter(
      (item) => item.metric_type === 'Valuation'
    );

    if (valuationData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn(
          'transformValuationChartData: No Valuation metric found, using Market Cap as fallback',
          {
            availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
          }
        );
      }
      valuationData = filteredData.filter((item) => item.metric_type === 'Market Cap');
      if (valuationData.length === 0) return null;
    }

    // Group by period_label and take latest by captured_date
    const quarterGroups = new Map<string, StocksValuationTrendAnalysis[]>();
    valuationData.forEach((item) => {
      const key = item.period_label || '';
      if (!quarterGroups.has(key)) {
        quarterGroups.set(key, []);
      }
      quarterGroups.get(key)?.push(item);
    });

    const chartData: PriceChartDataPoint[] = Array.from(quarterGroups.entries())
      .map(([periodLabel, items]) => {
        const latest = items.sort(
          (a, b) =>
            new Date(b.captured_date || '').getTime() -
            new Date(a.captured_date || '').getTime()
        )[0];
        const valuation =
          typeof latest.valuation === 'number'
            ? latest.valuation
            : parseFloat(String(latest.valuation || 0)) || 0;
        return { month: periodLabel, price: valuation };
      })
      .sort((a, b) => {
        const [yA, qA] = a.month.split('-Q');
        const [yB, qB] = b.month.split('-Q');
        return yA !== yB
          ? parseInt(yA) - parseInt(yB)
          : parseInt(qA || '0') - parseInt(qB || '0');
      })
      .filter((point) => {
        const currentYear = new Date().getFullYear();
        const cutoffYear = currentYear - 5;
        const [yearStr] = point.month.split('-Q');
        const year = parseInt(yearStr);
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

  // Annually: Use pre-aggregated annual data (period_label format: "2024", "2023")
  // Strategy: Filter for Valuation metric first, fallback to Market Cap if not available
  if (selectedPeriod === 'Annually') {
    let valuationData = filteredData.filter(
      (item) => item.metric_type === 'Valuation'
    );

    if (valuationData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn(
          'transformValuationChartData: No Valuation metric found, using Market Cap as fallback',
          {
            availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
          }
        );
      }
      valuationData = filteredData.filter((item) => item.metric_type === 'Market Cap');
      if (valuationData.length === 0) return null;
    }

    // Group by period_label and take latest by captured_date
    const yearGroups = new Map<string, StocksValuationTrendAnalysis[]>();
    valuationData.forEach((item) => {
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
        const valuation =
          typeof latest.valuation === 'number'
            ? latest.valuation
            : parseFloat(String(latest.valuation || 0)) || 0;
        return { month: periodLabel, price: valuation };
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


import { StocksNetIncomeTrendAnalysis } from '@ef-workspace/shared-utility';
import { PriceChartData, PriceChartDataPoint } from './types';
import {
  FilterPeriod,
  matchesPeriodFilter,
} from './period-mapping';

/**
 * Transforms net income trend analysis API data to PriceChartData format
 * Filters by selected period and aggregates data accordingly
 * Handles period_label formats: "2024-Q1" (Quarterly/TTM), "2024" (Annual)
 */
export const transformNetIncomeChartData = (
  apiData: StocksNetIncomeTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod
): PriceChartData | null => {
  if (!apiData || apiData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformNetIncomeChartData: No API data provided');
    }
    return null;
  }

  // Filter data by selected period
  const filteredData = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filteredData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformNetIncomeChartData: No data matches period filter', {
        selectedPeriod,
        totalApiData: apiData.length,
        periodTypes: [...new Set(apiData.map(d => d.period_type))],
      });
    }
    return null;
  }

  // TTM: Use period_label directly (format: "2024-Q1")
  if (selectedPeriod === 'Quarterly (TTM)') {
    // For TTM, find the most recent TTM entry
    const ttmData = filteredData
      .filter((item) => item.period_type === 'TTM' || item.period_type === 'ttm')
      .sort((a, b) => {
        // Sort by period_label first (chronologically), then by captured_date
        const [yA, qA] = (a.period_label || '').split('-Q');
        const [yB, qB] = (b.period_label || '').split('-Q');
        if (yA !== yB) {
          const yearDiff = parseInt(yA) - parseInt(yB);
          if (yearDiff !== 0) return -yearDiff; // Descending
        }
        const quarterDiff = parseInt(qA || '0') - parseInt(qB || '0');
        if (quarterDiff !== 0) return -quarterDiff; // Descending
        // If same period, use captured_date
        return (
          new Date(b.captured_date || '').getTime() -
          new Date(a.captured_date || '').getTime()
        );
      })[0];

    if (!ttmData) return null;

    const netIncome =
      typeof ttmData.net_income === 'number'
        ? ttmData.net_income
        : parseFloat(String(ttmData.net_income || 0)) || 0;

    return {
      currentPrice: netIncome,
      priceChange: 0,
      chartData: [{ month: ttmData.period_label || 'TTM', price: netIncome }],
    };
  }

  // Quarterly: Use pre-aggregated quarterly data (period_label format: "2024-Q1", "2024-Q2")
  if (selectedPeriod === 'Quarterly') {
    const netIncomeData = filteredData.filter(
      (item) => item.metric_type === 'Net Income'
    );

    if (netIncomeData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformNetIncomeChartData: No Net Income metric found for Quarterly', {
          availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
        });
      }
      return null;
    }

    // Group by period_label and take latest by captured_date
    const quarterGroups = new Map<string, StocksNetIncomeTrendAnalysis[]>();
    netIncomeData.forEach((item) => {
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
        const netIncome =
          typeof latest.net_income === 'number'
            ? latest.net_income
            : parseFloat(String(latest.net_income || 0)) || 0;
        return { month: periodLabel, price: netIncome };
      })
      .sort((a, b) => {
        // Sort quarters chronologically (e.g., "2024-Q1", "2024-Q2")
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
  if (selectedPeriod === 'Annually') {
    const netIncomeData = filteredData.filter(
      (item) => item.metric_type === 'Net Income'
    );

    if (netIncomeData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformNetIncomeChartData: No Net Income metric found for Annually', {
          availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
        });
      }
      return null;
    }

    // Group by period_label and take latest by captured_date
    const yearGroups = new Map<string, StocksNetIncomeTrendAnalysis[]>();
    netIncomeData.forEach((item) => {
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
        const netIncome =
          typeof latest.net_income === 'number'
            ? latest.net_income
            : parseFloat(String(latest.net_income || 0)) || 0;
        return { month: periodLabel, price: netIncome };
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


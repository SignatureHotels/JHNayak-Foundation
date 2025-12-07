import { StocksEbitdaTrendAnalysis } from '@ef-workspace/shared-utility';
import { BarChartData, BarChartDataPoint } from './types';
import {
  FilterPeriod,
  matchesPeriodFilter,
} from './period-mapping';

/**
 * Transforms EBITDA trend analysis API data to BarChartData format
 * Filters by selected period and aggregates data accordingly
 * Handles period_label formats: "2024-Q1" (Quarterly/TTM), "2024" (Annual)
 */
export const transformEbitdaChartData = (
  apiData: StocksEbitdaTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod
): BarChartData | null => {
  if (!apiData || apiData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformEbitdaChartData: No API data provided');
    }
    return null;
  }

  // Filter data by selected period
  const filteredData = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filteredData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformEbitdaChartData: No data matches period filter', {
        selectedPeriod,
        totalApiData: apiData.length,
        periodTypes: [...new Set(apiData.map(d => d.period_type))],
      });
    }
    return null;
  }

  // TTM: Use period_label directly
  if (selectedPeriod === 'Quarterly (TTM)') {
    // For TTM, find the most recent TTM entry
    const ttmData = filteredData
      .filter((item) => item.period_type === 'TTM' || item.period_type === 'ttm')
      .sort((a, b) => {
        // Sort by period_label (chronologically descending), then by captured_date
        const [yA, qA] = (a.period_label || '').split('-Q');
        const [yB, qB] = (b.period_label || '').split('-Q');
        if (yA !== yB) return parseInt(yB) - parseInt(yA); // Descending year
        if (qA !== qB) return parseInt(qB || '0') - parseInt(qA || '0'); // Descending quarter
        return new Date(b.captured_date || '').getTime() - new Date(a.captured_date || '').getTime();
      })[0];

    if (!ttmData) return null;

    const ebitda =
      typeof ttmData.ebitda === 'number'
        ? ttmData.ebitda
        : parseFloat(String(ttmData.ebitda || 0)) || 0;

    return {
      currentValue: ebitda,
      valueChange: 0,
      chartData: [{ quarter: ttmData.period_label || 'TTM', revenue: ebitda }],
    };
  }

  // Quarterly: Use pre-aggregated quarterly data (period_label format: "2024-Q1", "2024-Q2")
  if (selectedPeriod === 'Quarterly') {
    const ebitdaData = filteredData.filter(
      (item) => item.metric_type === 'EBITDA'
    );

    if (ebitdaData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformEbitdaChartData: No EBITDA metric found for Quarterly', {
          availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
        });
      }
      return null;
    }

    // Group by period_label and take latest by captured_date
    const quarterGroups = new Map<string, StocksEbitdaTrendAnalysis[]>();
    ebitdaData.forEach((item) => {
      const key = item.period_label || '';
      if (!quarterGroups.has(key)) {
        quarterGroups.set(key, []);
      }
      quarterGroups.get(key)?.push(item);
    });

    const chartData: BarChartDataPoint[] = Array.from(quarterGroups.entries())
      .map(([periodLabel, items]) => {
        const latest = items.sort(
          (a, b) =>
            new Date(b.captured_date || '').getTime() -
            new Date(a.captured_date || '').getTime()
        )[0];
        const ebitda =
          typeof latest.ebitda === 'number'
            ? latest.ebitda
            : parseFloat(String(latest.ebitda || 0)) || 0;
        
        // Use period_label directly on X-axis (e.g., "2024-Q1")
        return { quarter: periodLabel, revenue: ebitda };
      })
      .sort((a, b) => {
        // Sort quarters chronologically (e.g., "2024-Q1", "2024-Q2")
        const [yA, qA] = a.quarter.split('-Q');
        const [yB, qB] = b.quarter.split('-Q');
        return yA !== yB
          ? parseInt(yA) - parseInt(yB)
          : parseInt(qA || '0') - parseInt(qB || '0');
      })
      .filter((point) => {
        const currentYear = new Date().getFullYear();
        const cutoffYear = currentYear - 5;
        const [yearStr] = point.quarter.split('-Q');
        const year = parseInt(yearStr);
        return !isNaN(year) && year >= cutoffYear;
      });

    if (chartData.length === 0) return null;

    const currentValue =
      typeof chartData[chartData.length - 1].revenue === 'number'
        ? chartData[chartData.length - 1].revenue
        : parseFloat(String(chartData[chartData.length - 1].revenue)) || 0;

    const valueChange =
      chartData.length > 1
        ? (() => {
            const previousValue =
              typeof chartData[chartData.length - 2].revenue === 'number'
                ? chartData[chartData.length - 2].revenue
                : parseFloat(String(chartData[chartData.length - 2].revenue)) || 0;
            return previousValue !== 0
              ? ((currentValue - previousValue) / previousValue) * 100
              : 0;
          })()
        : 0;

    return { currentValue, valueChange, chartData };
  }

  // Annually: Use pre-aggregated annual data (period_label format: "2024", "2023")
  if (selectedPeriod === 'Annually') {
    const ebitdaData = filteredData.filter(
      (item) => item.metric_type === 'EBITDA'
    );

    if (ebitdaData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformEbitdaChartData: No EBITDA metric found for Annually', {
          availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
        });
      }
      return null;
    }

    // Group by period_label and take latest by captured_date
    const yearGroups = new Map<string, StocksEbitdaTrendAnalysis[]>();
    ebitdaData.forEach((item) => {
      const key = item.period_label || '';
      if (!yearGroups.has(key)) {
        yearGroups.set(key, []);
      }
      yearGroups.get(key)?.push(item);
    });

    const chartData: BarChartDataPoint[] = Array.from(yearGroups.entries())
      .map(([periodLabel, items]) => {
        const latest = items.sort(
          (a, b) =>
            new Date(b.captured_date || '').getTime() -
            new Date(a.captured_date || '').getTime()
        )[0];
        const ebitda =
          typeof latest.ebitda === 'number'
            ? latest.ebitda
            : parseFloat(String(latest.ebitda || 0)) || 0;
        return { quarter: periodLabel, revenue: ebitda }; // Use year as quarter label for annual data
      })
      .sort((a, b) => parseInt(a.quarter) - parseInt(b.quarter))
      .filter((point) => {
        const currentYear = new Date().getFullYear();
        const cutoffYear = currentYear - 5;
        const year = parseInt(point.quarter);
        return !isNaN(year) && year >= cutoffYear;
      });

    if (chartData.length === 0) return null;

    const currentValue =
      typeof chartData[chartData.length - 1].revenue === 'number'
        ? chartData[chartData.length - 1].revenue
        : parseFloat(String(chartData[chartData.length - 1].revenue)) || 0;

    const valueChange =
      chartData.length > 1
        ? (() => {
            const previousValue =
              typeof chartData[chartData.length - 2].revenue === 'number'
                ? chartData[chartData.length - 2].revenue
                : parseFloat(String(chartData[chartData.length - 2].revenue)) || 0;
            return previousValue !== 0
              ? ((currentValue - previousValue) / previousValue) * 100
              : 0;
          })()
        : 0;

    return { currentValue, valueChange, chartData };
  }

  return null;
};


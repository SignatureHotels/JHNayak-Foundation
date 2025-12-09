import { StocksReturnOfCapitalTrendAnalysis } from '@ef-workspace/shared-utility';
import { GroupedBarChartData, GroupedBarChartDataPoint } from './types';
import {
  FilterPeriod,
  matchesPeriodFilter,
} from './period-mapping';

/**
 * Transforms return of capital trend analysis API data to GroupedBarChartData format
 * Filters by selected period and aggregates data accordingly
 * Handles period_label formats: "2024-Q1" (Quarterly/TTM), "2024" (Annual)
 * Groups multiple metric_types (e.g., "Return On Equity", "Return On Assets") per period
 */
export const transformReturnOfCapitalChartData = (
  apiData: StocksReturnOfCapitalTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod
): GroupedBarChartData | null => {
  if (!apiData || apiData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformReturnOfCapitalChartData: No API data provided');
    }
    return null;
  }

  // Filter data by selected period
  const filteredData = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filteredData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformReturnOfCapitalChartData: No data matches period filter', {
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
        return (
          new Date(b.captured_date || '').getTime() -
          new Date(a.captured_date || '').getTime()
        );
      });

    if (ttmData.length === 0) return null;

    // Group by metric_type to get all values for TTM
    const metricGroups = new Map<string, StocksReturnOfCapitalTrendAnalysis[]>();
    ttmData.forEach((item) => {
      const key = item.metric_type || '';
      if (!metricGroups.has(key)) {
        metricGroups.set(key, []);
      }
      metricGroups.get(key)?.push(item);
    });

    const values: number[] = [];
    const labels: string[] = [];
    
    Array.from(metricGroups.entries()).forEach(([metricType, items]) => {
      const latest = items.sort(
        (a, b) =>
          new Date(b.captured_date || '').getTime() -
          new Date(a.captured_date || '').getTime()
      )[0];
      
      const returnOfCapitalRaw = latest.return_of_capital;
      let returnOfCapital: number;
      
      if (typeof returnOfCapitalRaw === 'number') {
        returnOfCapital = returnOfCapitalRaw;
      } else if (returnOfCapitalRaw === null || returnOfCapitalRaw === undefined) {
        return; // Skip null/undefined values
      } else {
        const parsed = parseFloat(String(returnOfCapitalRaw));
        if (isNaN(parsed)) {
          return; // Skip NaN values
        }
        returnOfCapital = parsed;
      }
      
      // Only add if value is a valid number
      values.push(returnOfCapital);
      labels.push(metricType);
    });

    if (values.length === 0) return null;

    const currentValue = values[0] || 0;

    return {
      currentValue,
      valueChange: 0,
      chartData: [{ quarter: 'TTM', values, labels }],
    };
  }

  // Quarterly: Use pre-aggregated quarterly data (period_label format: "2024-Q1", "2024-Q2")
  if (selectedPeriod === 'Quarterly') {
    const returnOfCapitalData = filteredData.filter(
      (item) => item.period_type === 'Quarterly' || item.period_type === 'quarterly'
    );

    if (returnOfCapitalData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformReturnOfCapitalChartData: No Quarterly data found', {
          availablePeriodTypes: [...new Set(filteredData.map(d => d.period_type))],
        });
      }
      return null;
    }

    // Group by period_label, then by metric_type
    const periodGroups = new Map<string, Map<string, StocksReturnOfCapitalTrendAnalysis[]>>();
    
    returnOfCapitalData.forEach((item) => {
      const periodKey = item.period_label || '';
      if (!periodGroups.has(periodKey)) {
        periodGroups.set(periodKey, new Map());
      }
      
      const metricKey = item.metric_type || '';
      const metricMap = periodGroups.get(periodKey)!;
      if (!metricMap.has(metricKey)) {
        metricMap.set(metricKey, []);
      }
      metricMap.get(metricKey)?.push(item);
    });

    const chartData: GroupedBarChartDataPoint[] = Array.from(periodGroups.entries())
      .map(([periodLabel, metricMap]) => {
        const values: number[] = [];
        const labels: string[] = [];
        
        // Get all metric types for this period, sorted by metric_type for consistency
        Array.from(metricMap.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .forEach(([metricType, items]) => {
            const latest = items.sort(
              (a, b) =>
                new Date(b.captured_date || '').getTime() -
                new Date(a.captured_date || '').getTime()
            )[0];
            
            const returnOfCapitalRaw = latest.return_of_capital;
            let returnOfCapital: number;
            
            if (typeof returnOfCapitalRaw === 'number') {
              returnOfCapital = returnOfCapitalRaw;
            } else if (returnOfCapitalRaw === null || returnOfCapitalRaw === undefined) {
              return; // Skip null/undefined values
            } else {
              const parsed = parseFloat(String(returnOfCapitalRaw));
              if (isNaN(parsed)) {
                return; // Skip NaN values
              }
              returnOfCapital = parsed;
            }
            
            // Only add if value is a valid number
            values.push(returnOfCapital);
            labels.push(metricType);
          });

        // Use period_label directly (e.g., "2024-Q1", "2025-Q2")
        // The chart component can format it as needed
        return { quarter: periodLabel, values, labels };
      })
      .filter((point) => point.values.length > 0)
      .sort((a, b) => {
        // Sort quarters chronologically (e.g., "2024-Q1", "2024-Q2", "2025-Q1")
        const parseQuarter = (q: string): { year: number; quarter: number } => {
          const match = q.match(/(\d{4})-Q(\d+)/);
          return match
            ? { year: parseInt(match[1], 10), quarter: parseInt(match[2], 10) }
            : { year: 0, quarter: 0 };
        };
        
        const aParsed = parseQuarter(a.quarter);
        const bParsed = parseQuarter(b.quarter);
        return aParsed.year !== bParsed.year
          ? aParsed.year - bParsed.year
          : aParsed.quarter - bParsed.quarter;
      })
      .filter((point) => {
        // Filter for last 5 years (20 quarters)
        const currentYear = new Date().getFullYear();
        const cutoffYear = currentYear - 5;
        const match = point.quarter.match(/(\d{4})-Q\d+/);
        const year = match ? parseInt(match[1], 10) : null;
        return year !== null && year >= cutoffYear;
      })
      .filter((point) => {
        // Filter for last 5 years (20 quarters)
        // Since we're showing Q1-Q4, we'll show all available quarters
        return true;
      });

    if (chartData.length === 0) return null;

    // Calculate currentValue and valueChange from the latest period
    const latestPeriod = chartData[chartData.length - 1];
    const currentValue = latestPeriod.values[0] || 0;

    const valueChange =
      chartData.length > 1
        ? (() => {
            const previousPeriod = chartData[chartData.length - 2];
            const previousValue = previousPeriod.values[0] || 0;
            return previousValue !== 0
              ? ((currentValue - previousValue) / previousValue) * 100
              : 0;
          })()
        : 0;

    return { currentValue, valueChange, chartData };
  }

  // Annually: Use pre-aggregated annual data (period_label format: "2024", "2023")
  if (selectedPeriod === 'Annually') {
    const returnOfCapitalData = filteredData.filter(
      (item) => item.period_type === 'Annual' || item.period_type === 'annual'
    );

    if (returnOfCapitalData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformReturnOfCapitalChartData: No Annual data found', {
          availablePeriodTypes: [...new Set(filteredData.map(d => d.period_type))],
        });
      }
      return null;
    }

    // Group by period_label (year), then by metric_type
    const yearGroups = new Map<string, Map<string, StocksReturnOfCapitalTrendAnalysis[]>>();
    
    returnOfCapitalData.forEach((item) => {
      const yearKey = item.period_label || '';
      if (!yearGroups.has(yearKey)) {
        yearGroups.set(yearKey, new Map());
      }
      
      const metricKey = item.metric_type || '';
      const metricMap = yearGroups.get(yearKey)!;
      if (!metricMap.has(metricKey)) {
        metricMap.set(metricKey, []);
      }
      metricMap.get(metricKey)?.push(item);
    });

    const chartData: GroupedBarChartDataPoint[] = Array.from(yearGroups.entries())
      .map(([yearLabel, metricMap]) => {
        const values: number[] = [];
        const labels: string[] = [];
        
        // Get all metric types for this year, sorted by metric_type for consistency
        Array.from(metricMap.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .forEach(([metricType, items]) => {
            const latest = items.sort(
              (a, b) =>
                new Date(b.captured_date || '').getTime() -
                new Date(a.captured_date || '').getTime()
            )[0];
            
            const returnOfCapitalRaw = latest.return_of_capital;
            let returnOfCapital: number;
            
            if (typeof returnOfCapitalRaw === 'number') {
              returnOfCapital = returnOfCapitalRaw;
            } else if (returnOfCapitalRaw === null || returnOfCapitalRaw === undefined) {
              return; // Skip null/undefined values
            } else {
              const parsed = parseFloat(String(returnOfCapitalRaw));
              if (isNaN(parsed)) {
                return; // Skip NaN values
              }
              returnOfCapital = parsed;
            }
            
            // Only add if value is a valid number
            values.push(returnOfCapital);
            labels.push(metricType);
          });

        return { quarter: yearLabel, values, labels };
      })
      .filter((point) => point.values.length > 0)
      .sort((a, b) => parseInt(a.quarter) - parseInt(b.quarter))
      .filter((point) => {
        const currentYear = new Date().getFullYear();
        const cutoffYear = currentYear - 5;
        const year = parseInt(point.quarter);
        return !isNaN(year) && year >= cutoffYear;
      });

    if (chartData.length === 0) return null;

    // Calculate currentValue and valueChange from the latest year
    const latestYear = chartData[chartData.length - 1];
    const currentValue = latestYear.values[0] || 0;

    const valueChange =
      chartData.length > 1
        ? (() => {
            const previousYear = chartData[chartData.length - 2];
            const previousValue = previousYear.values[0] || 0;
            return previousValue !== 0
              ? ((currentValue - previousValue) / previousValue) * 100
              : 0;
          })()
        : 0;

    return { currentValue, valueChange, chartData };
  }

  return null;
};


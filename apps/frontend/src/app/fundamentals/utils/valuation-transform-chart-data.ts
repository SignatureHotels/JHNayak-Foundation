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

  // For TTM, use period_label directly
  if (selectedPeriod === 'Quarterly (TTM)') {
    const ttmData = filteredData.find((item) => item.period_label === 'TTM');
    if (!ttmData) return null;

    // Ensure valuation is a number
    const valuation = typeof ttmData.valuation === 'number' 
      ? ttmData.valuation 
      : parseFloat(String(ttmData.valuation || 0)) || 0;

    return {
      currentPrice: valuation,
      priceChange: 0, // TTM doesn't have change calculation
      chartData: [
        {
          month: 'TTM',
          price: valuation,
        },
      ],
    };
  }

  // For Quarterly, use pre-aggregated quarterly data from database
  // Strategy: Filter for Valuation metric first, fallback to Market Cap if Valuation not available
  if (selectedPeriod === 'Quarterly') {
    // First, try to filter for Valuation metric type
    let valuationData = filteredData.filter((item) => {
      return item.metric_type === 'Valuation';
    });

    // Fallback to Market Cap if Valuation is not available
    if (valuationData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformValuationChartData: No Valuation metric found, using Market Cap as fallback', {
          availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
          totalFilteredData: filteredData.length,
        });
      }
      valuationData = filteredData.filter((item) => {
        return item.metric_type === 'Market Cap';
      });
      
      if (valuationData.length === 0) {
        return null;
      }
    }

    // Use period_label directly from database (e.g., "2025-Q2", "2024-Q4")
    // Group by period_label to handle duplicates (take latest by captured_date if multiple)
    const quarterGroups = new Map<string, StocksValuationTrendAnalysis[]>();
    
    valuationData.forEach((item) => {
      const quarterKey = item.period_label || '';
      if (!quarterGroups.has(quarterKey)) {
        quarterGroups.set(quarterKey, []);
      }
      const group = quarterGroups.get(quarterKey);
      if (group) {
        group.push(item);
      }
    });

    // For each quarter, get the latest entry (by captured_date) and use period_label
    const chartData: PriceChartDataPoint[] = Array.from(quarterGroups.entries())
      .map(([periodLabel, items]) => {
        // Sort by date descending and take the latest
        const sorted = items.sort((a, b) => {
          const dateA = new Date(a.captured_date || '').getTime();
          const dateB = new Date(b.captured_date || '').getTime();
          return dateB - dateA; // Descending
        });
        const latest = sorted[0];
        // Ensure valuation is a number
        const valuation = typeof latest.valuation === 'number' 
          ? latest.valuation 
          : parseFloat(String(latest.valuation || 0)) || 0;
        return {
          month: periodLabel, // Use period_label directly (e.g., "2025-Q2")
          price: valuation,
        };
      })
      .sort((a, b) => {
        // Sort quarters chronologically (e.g., "2024-Q4", "2025-Q2")
        const [yA, qA] = a.month.split('-Q');
        const [yB, qB] = b.month.split('-Q');
        if (yA !== yB) return parseInt(yA) - parseInt(yB);
        return parseInt(qA || '0') - parseInt(qB || '0');
      })
      .filter((point) => {
        // Filter to show only last 5 years of data
        const currentYear = new Date().getFullYear();
        const cutoffYear = currentYear - 5;
        const [yearStr] = point.month.split('-Q');
        const year = parseInt(yearStr);
        return !isNaN(year) && year >= cutoffYear;
      });

    if (chartData.length === 0) return null;

    // Ensure prices are numbers
    const currentPrice = typeof chartData[chartData.length - 1].price === 'number'
      ? chartData[chartData.length - 1].price
      : parseFloat(String(chartData[chartData.length - 1].price)) || 0;
    
    // If there's only one data point, no previous period to compare, so return 0% change
    const priceChange = chartData.length > 1
      ? (() => {
          const previousPrice = typeof chartData[chartData.length - 2].price === 'number'
            ? chartData[chartData.length - 2].price
            : parseFloat(String(chartData[chartData.length - 2].price)) || 0;
          return previousPrice !== 0 
            ? ((currentPrice - previousPrice) / previousPrice) * 100 
            : 0;
        })()
      : 0;

    return {
      currentPrice,
      priceChange,
      chartData,
    };
  }

  // For Annually, use pre-aggregated annual data from database
  // Strategy: Filter for Valuation metric first, fallback to Market Cap if Valuation not available
  if (selectedPeriod === 'Annually') {
    // First, try to filter for Valuation metric type
    let valuationData = filteredData.filter((item) => {
      return item.metric_type === 'Valuation';
    });

    // Fallback to Market Cap if Valuation is not available
    if (valuationData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformValuationChartData: No Valuation metric found, using Market Cap as fallback', {
          availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
          totalFilteredData: filteredData.length,
        });
      }
      valuationData = filteredData.filter((item) => {
        return item.metric_type === 'Market Cap';
      });
      
      if (valuationData.length === 0) {
        return null;
      }
    }

    // Use period_label directly from database (e.g., "2024", "2023", "2022")
    // Group by period_label to handle duplicates (take latest by captured_date if multiple)
    const yearGroups = new Map<string, StocksValuationTrendAnalysis[]>();
    
    valuationData.forEach((item) => {
      const yearKey = item.period_label || '';
      if (!yearGroups.has(yearKey)) {
        yearGroups.set(yearKey, []);
      }
      const group = yearGroups.get(yearKey);
      if (group) {
        group.push(item);
      }
    });

    // For each year, get the latest entry (by captured_date) and use period_label
    const chartData: PriceChartDataPoint[] = Array.from(yearGroups.entries())
      .map(([periodLabel, items]) => {
        // Sort by date descending and take the latest
        const sorted = items.sort((a, b) => {
          const dateA = new Date(a.captured_date || '').getTime();
          const dateB = new Date(b.captured_date || '').getTime();
          return dateB - dateA; // Descending
        });
        const latest = sorted[0];
        // Ensure valuation is a number
        const valuation = typeof latest.valuation === 'number' 
          ? latest.valuation 
          : parseFloat(String(latest.valuation || 0)) || 0;
        return {
          month: periodLabel, // Use period_label directly (e.g., "2024", "2023")
          price: valuation,
        };
      })
      .sort((a, b) => parseInt(a.month) - parseInt(b.month)) // Sort years chronologically
      .filter((point) => {
        // Filter to show only last 5 years of data
        const currentYear = new Date().getFullYear();
        const cutoffYear = currentYear - 5;
        const year = parseInt(point.month);
        return !isNaN(year) && year >= cutoffYear;
      });

    if (chartData.length === 0) return null;

    // Ensure prices are numbers
    const currentPrice = typeof chartData[chartData.length - 1].price === 'number'
      ? chartData[chartData.length - 1].price
      : parseFloat(String(chartData[chartData.length - 1].price)) || 0;
    
    // If there's only one data point, no previous period to compare, so return 0% change
    const priceChange = chartData.length > 1
      ? (() => {
          const previousPrice = typeof chartData[chartData.length - 2].price === 'number'
            ? chartData[chartData.length - 2].price
            : parseFloat(String(chartData[chartData.length - 2].price)) || 0;
          return previousPrice !== 0 
            ? ((currentPrice - previousPrice) / previousPrice) * 100 
            : 0;
        })()
      : 0;

    return {
      currentPrice,
      priceChange,
      chartData,
    };
  }

  return null;
};


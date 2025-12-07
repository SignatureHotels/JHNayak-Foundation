import { StocksValuationTrendAnalysis } from '@ef-workspace/shared-utility';
import { PriceChartData, PriceChartDataPoint } from './types';
import {
  FilterPeriod,
  matchesPeriodFilter,
  getQuarterLabel,
  getYearLabel,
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

    return {
      currentPrice: ttmData.valuation || 0,
      priceChange: 0, // TTM doesn't have change calculation
      chartData: [
        {
          month: 'TTM',
          price: ttmData.valuation || 0,
        },
      ],
    };
  }

  // For Quarterly, aggregate Daily data by quarter
  // Strategy: Filter for Valuation metric first, fallback to Market Cap if Valuation not available
  if (selectedPeriod === 'Quarterly') {
    // First, try to filter for Valuation metric type
    let valuationData = filteredData.filter((item) => {
      if (!item.captured_date) return false;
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
        if (!item.captured_date) return false;
        return item.metric_type === 'Market Cap';
      });
      
      if (valuationData.length === 0) {
        return null;
      }
    }

    // Group by quarter (year + quarter)
    const quarterGroups = new Map<string, StocksValuationTrendAnalysis[]>();
    
    valuationData.forEach((item) => {
      const quarterKey = getQuarterLabel(item.captured_date || '');
      if (!quarterGroups.has(quarterKey)) {
        quarterGroups.set(quarterKey, []);
      }
      const group = quarterGroups.get(quarterKey);
      if (group) {
        group.push(item);
      }
    });

    // For each quarter, get the latest entry (by captured_date)
    const chartData: PriceChartDataPoint[] = Array.from(quarterGroups.entries())
      .map(([quarterLabel, items]) => {
        // Sort by date descending and take the latest
        const sorted = items.sort((a, b) => {
          const dateA = new Date(a.captured_date || '').getTime();
          const dateB = new Date(b.captured_date || '').getTime();
          return dateB - dateA; // Descending
        });
        const latest = sorted[0];
        return {
          month: quarterLabel,
          price: latest.valuation || 0,
        };
      })
      .sort((a, b) => {
        // Sort quarters chronologically
        const [qA, yA] = a.month.split(' ');
        const [qB, yB] = b.month.split(' ');
        if (yA !== yB) return parseInt(yA) - parseInt(yB);
        const qOrder = { Q1: 1, Q2: 2, Q3: 3, Q4: 4 };
        return (qOrder[qA as keyof typeof qOrder] || 0) - (qOrder[qB as keyof typeof qOrder] || 0);
      });

    if (chartData.length === 0) return null;

    const currentPrice = chartData[chartData.length - 1].price;
    const previousPrice = chartData.length > 1 ? chartData[chartData.length - 2].price : currentPrice;
    const priceChange = previousPrice !== 0 
      ? ((currentPrice - previousPrice) / previousPrice) * 100 
      : 0;

    return {
      currentPrice,
      priceChange,
      chartData,
    };
  }

  // For Annually, aggregate Daily data by year
  // Strategy: Filter for Valuation metric first, fallback to Market Cap if Valuation not available
  if (selectedPeriod === 'Annually') {
    // First, try to filter for Valuation metric type
    let valuationData = filteredData.filter((item) => {
      if (!item.captured_date) return false;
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
        if (!item.captured_date) return false;
        return item.metric_type === 'Market Cap';
      });
      
      if (valuationData.length === 0) {
        return null;
      }
    }

    // Group by year
    const yearGroups = new Map<string, StocksValuationTrendAnalysis[]>();
    
    valuationData.forEach((item) => {
      const yearKey = getYearLabel(item.captured_date || '');
      if (!yearGroups.has(yearKey)) {
        yearGroups.set(yearKey, []);
      }
      const group = yearGroups.get(yearKey);
      if (group) {
        group.push(item);
      }
    });

    // For each year, get the latest entry (by captured_date)
    const chartData: PriceChartDataPoint[] = Array.from(yearGroups.entries())
      .map(([yearLabel, items]) => {
        // Sort by date descending and take the latest
        const sorted = items.sort((a, b) => {
          const dateA = new Date(a.captured_date || '').getTime();
          const dateB = new Date(b.captured_date || '').getTime();
          return dateB - dateA; // Descending
        });
        const latest = sorted[0];
        return {
          month: yearLabel,
          price: latest.valuation || 0,
        };
      })
      .sort((a, b) => parseInt(a.month) - parseInt(b.month)); // Sort years chronologically

    if (chartData.length === 0) return null;

    const currentPrice = chartData[chartData.length - 1].price;
    const previousPrice = chartData.length > 1 ? chartData[chartData.length - 2].price : currentPrice;
    const priceChange = previousPrice !== 0 
      ? ((currentPrice - previousPrice) / previousPrice) * 100 
      : 0;

    return {
      currentPrice,
      priceChange,
      chartData,
    };
  }

  return null;
};


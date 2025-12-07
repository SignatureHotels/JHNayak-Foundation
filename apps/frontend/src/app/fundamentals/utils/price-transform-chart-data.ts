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

  if (process.env.NODE_ENV === 'development') {
    console.log('🔍 transformPriceChartData - Period Filter Debug:', {
      selectedPeriod,
      totalApiData: apiData.length,
      filteredDataLength: filteredData.length,
      allPeriodTypes: [...new Set(apiData.map(d => d.period_type))],
      allPeriodLabels: [...new Set(apiData.map(d => d.period_label))],
      filteredPeriodLabels: [...new Set(filteredData.map(d => d.period_label))],
      sampleApiData: apiData.slice(0, 5).map(d => ({
        period_type: d.period_type,
        period_label: d.period_label,
        metric_type: d.metric_type,
        price: d.price,
      })),
    });
  }

  if (filteredData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformPriceChartData: No data matches period filter', {
        selectedPeriod,
        totalApiData: apiData.length,
        periodTypes: [...new Set(apiData.map(d => d.period_type))],
        periodLabels: [...new Set(apiData.map(d => d.period_label))],
      });
    }
    return null;
  }

  // For TTM, use period_label directly
  if (selectedPeriod === 'Quarterly (TTM)') {
    const ttmData = filteredData.find((item) => item.period_label === 'TTM');
    if (!ttmData) return null;

    // Ensure price is a number
    const price = typeof ttmData.price === 'number' 
      ? ttmData.price 
      : parseFloat(String(ttmData.price || 0)) || 0;

    return {
      currentPrice: price,
      priceChange: 0, // TTM doesn't have change calculation
      chartData: [
        {
          month: 'TTM',
          price: price,
        },
      ],
    };
  }

  // For Quarterly, use pre-aggregated quarterly data from database
  // Period labels are in format "Q4 2020", "Q1 2021", etc.
  if (selectedPeriod === 'Quarterly') {
    // Filter for Price metric type
    const priceData = filteredData.filter((item) => {
      return item.metric_type === 'Price';
    });

    if (priceData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformPriceChartData: No Price metric found for Quarterly', {
          availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
          totalFilteredData: filteredData.length,
        });
      }
      return null;
    }

    // Group by period_label to handle duplicates (take latest by captured_date if multiple)
    const quarterGroups = new Map<string, StocksPriceTrendAnalysis[]>();
    
    priceData.forEach((item) => {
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
        // Ensure price is a number
        const price = typeof latest.price === 'number' 
          ? latest.price 
          : parseFloat(String(latest.price || 0)) || 0;
        return {
          month: periodLabel, // Use period_label directly (e.g., "Q4 2020", "Q1 2021")
          price: price,
        };
      })
      .sort((a, b) => {
        // Sort quarters chronologically (e.g., "Q4 2020", "Q1 2021", "Q2 2021")
        // Parse "Q4 2020" format
        const parseQuarter = (label: string): { year: number; quarter: number } => {
          const match = label.match(/Q(\d+)\s+(\d{4})/);
          if (match) {
            return { year: parseInt(match[2], 10), quarter: parseInt(match[1], 10) };
          }
          return { year: 0, quarter: 0 };
        };
        const aParsed = parseQuarter(a.month);
        const bParsed = parseQuarter(b.month);
        if (aParsed.year !== bParsed.year) {
          return aParsed.year - bParsed.year;
        }
        return aParsed.quarter - bParsed.quarter;
      })
      .filter((point) => {
        // Filter to show only last 5 years of data
        const currentYear = new Date().getFullYear();
        const cutoffYear = currentYear - 5;
        const parseQuarter = (label: string): number | null => {
          const match = label.match(/Q\d+\s+(\d{4})/);
          return match ? parseInt(match[1], 10) : null;
        };
        const year = parseQuarter(point.month);
        return year !== null && year >= cutoffYear;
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
  // Period labels are in format "2024", "2023", etc.
  if (selectedPeriod === 'Annually') {
    // Filter for Price metric type
    const priceData = filteredData.filter((item) => {
      return item.metric_type === 'Price';
    });

    if (priceData.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('transformPriceChartData: No Price metric found for Annually', {
          availableMetricTypes: [...new Set(filteredData.map(d => d.metric_type))],
          totalFilteredData: filteredData.length,
        });
      }
      return null;
    }

    // Use period_label directly from database (e.g., "2024", "2023", "2022")
    // Group by period_label to handle duplicates (take latest by captured_date if multiple)
    const yearGroups = new Map<string, StocksPriceTrendAnalysis[]>();
    
    priceData.forEach((item) => {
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
        // Ensure price is a number
        const price = typeof latest.price === 'number' 
          ? latest.price 
          : parseFloat(String(latest.price || 0)) || 0;
        return {
          month: periodLabel, // Use period_label directly (e.g., "2024", "2023")
          price: price,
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

    if (process.env.NODE_ENV === 'development') {
      console.log('📊 transformPriceChartData - Annual Data Processing:', {
        selectedPeriod,
        priceDataLength: priceData.length,
        yearGroupsSize: yearGroups.size,
        yearGroupKeys: Array.from(yearGroups.keys()),
        chartDataLength: chartData.length,
        chartDataPoints: chartData.map(d => ({ month: d.month, price: d.price })),
        currentYear: new Date().getFullYear(),
        cutoffYear: new Date().getFullYear() - 5,
      });
    }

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


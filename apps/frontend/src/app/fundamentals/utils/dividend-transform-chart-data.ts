import { StocksDividendTrendAnalysis } from '@ef-workspace/shared-utility';
import { PriceChartData, PriceChartDataPoint } from './types';
import {
  FilterPeriod,
  matchesPeriodFilter,
} from './period-mapping';

/**
 * Transforms dividend trend analysis API data to PriceChartData format
 * Filters by selected period and uses "Dividend Per Share" metric_type
 * Handles period_label formats: "2025-Q2" (Quarterly), "2024" (Annual), "TTM" (TTM)
 */
export const transformDividendChartData = (
  apiData: StocksDividendTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod
): PriceChartData | null => {
  if (!apiData || apiData.length === 0) {
    return null;
  }

  // Filter data by selected period
  const filteredData = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filteredData.length === 0) {
    return null;
  }

  // Filter for "Dividend Per Share" metric type
  const dividendPerShareData = filteredData.filter(
    (item) => item.metric_type === 'Dividend Per Share'
  );

  if (dividendPerShareData.length === 0) {
    return null;
  }

  // TTM: Use period_label directly
  if (selectedPeriod === 'Quarterly (TTM)') {
    const ttmData = dividendPerShareData.find(
      (item) => item.period_label === 'TTM'
    );
    if (!ttmData) return null;

    const dividendValue =
      typeof ttmData.dividend_value === 'number'
        ? ttmData.dividend_value
        : parseFloat(String(ttmData.dividend_value || 0)) || 0;

    return {
      currentPrice: dividendValue,
      priceChange: 0,
      chartData: [{ month: 'TTM', price: dividendValue }],
    };
  }

  // Quarterly: Use pre-aggregated quarterly data (period_label format: "2025-Q2", "2024-Q4")
  if (selectedPeriod === 'Quarterly') {
    // Group by period_label and take latest by captured_date
    const quarterGroups = new Map<string, StocksDividendTrendAnalysis[]>();
    dividendPerShareData.forEach((item) => {
      const key = (item.period_label || '').trim();
      if (!quarterGroups.has(key)) {
        quarterGroups.set(key, []);
      }
      quarterGroups.get(key)?.push(item);
    });

    const parseQuarter = (label: string): { year: number; quarter: number } => {
      const trimmed = label.trim();
      // Handle both "2025-Q2" and "Q2 2025" formats
      const match1 = trimmed.match(/(\d{4})-Q(\d+)/); // "2025-Q2" format
      const match2 = trimmed.match(/Q(\d+)\s+(\d{4})/); // "Q2 2025" format
      if (match1) {
        return { year: parseInt(match1[1], 10), quarter: parseInt(match1[2], 10) };
      } else if (match2) {
        return { year: parseInt(match2[2], 10), quarter: parseInt(match2[1], 10) };
      }
      return { year: 0, quarter: 0 };
    };

    const chartData: PriceChartDataPoint[] = Array.from(quarterGroups.entries())
      .map(([periodLabel, items]) => {
        const latest = items.sort(
          (a, b) =>
            new Date(b.captured_date || '').getTime() -
            new Date(a.captured_date || '').getTime()
        )[0];
        const dividendValue =
          typeof latest.dividend_value === 'number'
            ? latest.dividend_value
            : parseFloat(String(latest.dividend_value || 0)) || 0;
        // Keep period_label format as "2025-Q2" as requested
        const formattedLabel = periodLabel;
        return { month: formattedLabel, price: dividendValue };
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
        // Handle both "2025-Q2" and "Q2 2025" formats
        const trimmed = point.month.trim();
        const match1 = trimmed.match(/(\d{4})-Q\d+/);
        const match2 = trimmed.match(/Q\d+\s+(\d{4})/);
        const year = match1 ? parseInt(match1[1], 10) : (match2 ? parseInt(match2[1], 10) : null);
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
    // Group by period_label and take latest by captured_date
    const yearGroups = new Map<string, StocksDividendTrendAnalysis[]>();
    dividendPerShareData.forEach((item) => {
      const key = (item.period_label || '').trim();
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
        const dividendValue =
          typeof latest.dividend_value === 'number'
            ? latest.dividend_value
            : parseFloat(String(latest.dividend_value || 0)) || 0;
        return { month: periodLabel, price: dividendValue };
      })
      .sort((a, b) => parseInt(a.month) - parseInt(b.month))
      .filter((point) => {
        const currentYear = new Date().getFullYear();
        const cutoffYear = currentYear - 5;
        const year = parseInt(point.month.trim());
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


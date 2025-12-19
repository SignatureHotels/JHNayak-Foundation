import {
  StocksFreeCashFlowMetricType,
  StocksFreeCashFlowTrendAnalysis,
} from '@ef-workspace/shared-utility';
import { PriceChartData, PriceChartDataPoint } from './types';
import { FilterPeriod, matchesPeriodFilter } from './period-mapping';

const sanitizeNumber = (value: unknown): number | null => {
  if (typeof value === 'number') {
    return isNaN(value) ? null : value;
  }
  if (value === null || value === undefined) return null;
  const parsed = parseFloat(String(value).replace(/,/g, ''));
  return isNaN(parsed) ? null : parsed;
};

const sortPeriodLabel = (a: string, b: string) => {
  const parse = (label: string) => {
    const trimmed = label.trim();
    const q = trimmed.match(/(\d{4})-Q(\d+)/);
    if (q) return { year: parseInt(q[1], 10), quarter: parseInt(q[2], 10) };
    const y = trimmed.match(/^(\d{4})$/);
    if (y) return { year: parseInt(y[1], 10), quarter: 0 };
    return { year: 0, quarter: 0 };
  };
  const pa = parse(a);
  const pb = parse(b);
  return pa.year !== pb.year ? pa.year - pb.year : pa.quarter - pb.quarter;
};

const withinLastFiveYears = (label: string) => {
  const currentYear = new Date().getFullYear();
  const cutoff = currentYear - 5;
  const trimmed = label.trim();
  const q = trimmed.match(/(\d{4})-Q\d+/);
  const y = trimmed.match(/^(\d{4})$/);
  const year = q ? parseInt(q[1], 10) : y ? parseInt(y[1], 10) : null;
  return year === null ? true : year >= cutoff;
};

export const transformFreeCashFlowChartData = (
  apiData: StocksFreeCashFlowTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod,
  selectedMetric?: StocksFreeCashFlowMetricType
): PriceChartData | null => {
  if (!apiData || apiData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformFreeCashFlowChartData: No API data provided');
    }
    return null;
  }

  // 1. Filter by Period Type
  const periodFiltered = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (periodFiltered.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        'transformFreeCashFlowChartData: No data matches period filter',
        {
          selectedPeriod,
          totalApiData: apiData.length,
          periodTypes: [...new Set(apiData.map((d) => d.period_type))],
        }
      );
    }
    return null;
  }

  // 2. Filter by Metric Type (if provided)
  const normalizeMetricType = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9]/g, '');

  // Default to 'Free Cash Flow' if no metric is selected
  const targetMetric = selectedMetric || 'Free Cash Flow';

  const metricFiltered = periodFiltered.filter((item) => {
    const metricType = item.metric_type || '';
    return (
      normalizeMetricType(metricType) === normalizeMetricType(targetMetric)
    );
  });

  if (metricFiltered.length === 0) return null;

  // 3. Deduplicate: Group by period_label and take the latest by captured_date
  const groups = new Map<string, StocksFreeCashFlowTrendAnalysis[]>();
  metricFiltered.forEach((item) => {
    const key = (item.period_label || '').trim();
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)?.push(item);
  });

  const uniqueItems: StocksFreeCashFlowTrendAnalysis[] = [];
  groups.forEach((items) => {
    // Sort descending by captured_date to get the "latest" entry for this period
    items.sort((a, b) => {
      const dateA = new Date(a.captured_date || 0).getTime();
      const dateB = new Date(b.captured_date || 0).getTime();
      return dateB - dateA;
    });
    if (items.length > 0) {
      uniqueItems.push(items[0]);
    }
  });

  // 4. Transform to Chart Points
  const points: PriceChartDataPoint[] = uniqueItems
    .map((item) => {
      const value = sanitizeNumber(item.free_cash_flow);
      if (value === null) return null;
      return {
        month: item.period_label || '',
        price: value,
      };
    })
    .filter((p): p is PriceChartDataPoint => !!p && withinLastFiveYears(p.month))
    .sort((a, b) => sortPeriodLabel(a.month, b.month));

  if (points.length === 0) return null;

  const currentPrice = points[points.length - 1].price;
  const priceChange =
    points.length > 1
      ? (() => {
        const prev = points[points.length - 2].price;
        return prev !== 0 ? ((currentPrice - prev) / prev) * 100 : 0;
      })()
      : 0;

  return {
    currentPrice,
    priceChange,
    chartData: points,
  };
};



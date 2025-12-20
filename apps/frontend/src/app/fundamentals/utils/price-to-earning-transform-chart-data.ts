import {
  StocksPriceToEarningMetricType,
  StocksPriceToEarningTrendAnalysis,
} from '@ef-workspace/shared-utility';
import { PriceChartData, PriceChartDataPoint } from './types';
import { FilterPeriod, matchesPeriodFilter } from './period-mapping';

const sanitizeNumber = (value: unknown): number | null => {
  if (typeof value === 'number') return isNaN(value) ? null : value;
  if (value === null || value === undefined) return null;
  const parsed = parseFloat(String(value).replace(/,/g, ''));
  return isNaN(parsed) ? null : parsed;
};

const sortPeriodLabel = (a: string, b: string) => {
  const parse = (label: string) => {
    const q = label.match(/(\d{4})-Q(\d+)/);
    if (q) return { year: parseInt(q[1], 10), quarter: parseInt(q[2], 10) };
    const y = label.match(/^(\d{4})$/);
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
  const q = label.match(/(\d{4})-Q\d+/);
  const y = label.match(/^(\d{4})$/);
  const year = q ? parseInt(q[1], 10) : y ? parseInt(y[1], 10) : null;
  return year === null ? true : year >= cutoff;
};

export const transformPriceToEarningChartData = (
  apiData: StocksPriceToEarningTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod,
  selectedMetric?: StocksPriceToEarningMetricType
): PriceChartData | null => {
  if (!apiData || apiData.length === 0) {
    return null;
  }

  const filtered = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filtered.length === 0) {
    return null;
  }

  const normalizeMetricType = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9]/g, '');

  // Default to 'Price to Earning' if no metric is selected to ensure clean initial view
  const targetMetric = selectedMetric || 'Price to Earning';

  const metricFiltered = filtered.filter((item) => {
    const metricType = item.metric_type || '';
    return (
      normalizeMetricType(metricType) === normalizeMetricType(targetMetric)
    );
  });

  // Deduplicate: Group by period_label and take the latest by captured_date
  const groups = new Map<string, StocksPriceToEarningTrendAnalysis[]>();
  metricFiltered.forEach((item) => {
    const key = (item.period_label || '').trim();
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)?.push(item);
  });

  const parseLabel = (label: string): { year: number; quarter: number } => {
    const trimmed = label.trim();
    const q = trimmed.match(/(\d{4})-Q(\d+)/);
    // Legacy format support if needed, though mostly standard now
    const qLegacy = trimmed.match(/Q(\d+)\s+(\d{4})/);
    const y = trimmed.match(/^(\d{4})$/);

    if (q) return { year: parseInt(q[1], 10), quarter: parseInt(q[2], 10) };
    if (qLegacy) return { year: parseInt(qLegacy[2], 10), quarter: parseInt(qLegacy[1], 10) };
    if (y) return { year: parseInt(y[1], 10), quarter: 0 };
    return { year: 0, quarter: 0 };
  };

  const points: PriceChartDataPoint[] = Array.from(groups.entries())
    .map(([periodLabel, items]) => {
      // Sort by captured_date descending to get latest
      const latest = items.sort(
        (a, b) =>
          new Date(b.captured_date || '').getTime() -
          new Date(a.captured_date || '').getTime()
      )[0];

      const value = sanitizeNumber(latest.price);
      if (value === null) return null;

      return {
        month: periodLabel,
        price: value,
      };
    })
    .filter((p): p is PriceChartDataPoint => !!p && withinLastFiveYears(p.month))
    .sort((a, b) => {
      const pa = parseLabel(a.month);
      const pb = parseLabel(b.month);
      return pa.year !== pb.year ? pa.year - pb.year : pa.quarter - pb.quarter;
    });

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



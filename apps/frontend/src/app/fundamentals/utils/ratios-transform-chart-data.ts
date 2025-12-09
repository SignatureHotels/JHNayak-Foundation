import { StocksRatiosTrendAnalysis } from '@ef-workspace/shared-utility';
import { GroupedBarChartData, GroupedBarChartDataPoint } from './types';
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

export const transformRatiosChartData = (
  apiData: StocksRatiosTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod,
  selectedMetric?: string
): GroupedBarChartData | null => {
  if (!apiData || apiData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformRatiosChartData: No API data provided');
    }
    return null;
  }

  const filtered = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filtered.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        'transformRatiosChartData: No data matches period filter',
        {
          selectedPeriod,
          totalApiData: apiData.length,
          periodTypes: [...new Set(apiData.map((d) => d.period_type))],
        }
      );
    }
    return null;
  }

  // Only keep selected metric if provided
  const metricFiltered = selectedMetric
    ? filtered.filter(
        (item) =>
          (item.metric_type || '').toLowerCase() ===
          selectedMetric.toLowerCase()
      )
    : filtered;

  const periodMap = new Map<string, { values: number[]; labels: string[] }>();

  metricFiltered.forEach((item) => {
    const label = item.period_label || '';
    if (!withinLastFiveYears(label)) return;
    const val = sanitizeNumber(item.metric_value);
    if (val === null) return;
    if (!periodMap.has(label)) periodMap.set(label, { values: [], labels: [] });
    const entry = periodMap.get(label)!;
    entry.values.push(val);
    entry.labels.push(item.metric_type || selectedMetric || 'Value');
  });

  const chartData: GroupedBarChartDataPoint[] = Array.from(
    periodMap.entries()
  )
    .map(([periodLabel, { values, labels }]) => ({
      quarter: periodLabel,
      values,
      labels,
    }))
    .filter((point) => point.values.length > 0)
    .sort((a, b) => sortPeriodLabel(a.quarter, b.quarter));

  if (chartData.length === 0) return null;

  const latest = chartData[chartData.length - 1];
  const currentValue = latest.values[0] || 0;
  const valueChange =
    chartData.length > 1
      ? (() => {
          const prev = chartData[chartData.length - 2];
          const prevVal = prev.values[0] || 0;
          return prevVal !== 0 ? ((currentValue - prevVal) / prevVal) * 100 : 0;
        })()
      : 0;

  return {
    currentValue,
    valueChange,
    chartData,
  };
};



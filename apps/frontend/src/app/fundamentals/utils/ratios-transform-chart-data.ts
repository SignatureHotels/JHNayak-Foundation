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
    // Handle YYYY-Q# (e.g. 2025-Q2)
    const q1 = label.match(/(\d{4})-Q(\d+)/i);
    if (q1) return { year: parseInt(q1[1], 10), quarter: parseInt(q1[2], 10) };

    // Handle Q#-YYYY (e.g. Q2-2025)
    const q2 = label.match(/Q(\d+)-(\d{4})/i);
    if (q2) return { year: parseInt(q2[2], 10), quarter: parseInt(q2[1], 10) };

    const y = label.match(/^(?:FY\s*)?(\d{4})$/i);
    if (y) return { year: parseInt(y[1], 10), quarter: 0 };
    return { year: 0, quarter: 0 };
  };
  const pa = parse(a);
  const pb = parse(b);
  return pa.year !== pb.year ? pa.year - pb.year : pa.quarter - pb.quarter;
};


export const transformRatiosChartData = (
  apiData: StocksRatiosTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod,
  selectedMetric?: string
): GroupedBarChartData | null => {
  if (!apiData || apiData.length === 0) {
    return null;
  }

  const filtered = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filtered.length === 0) {
    return null;
  }

  const DEFAULT_RATIO_METRICS = [
    'return on capital employed',
    'gross margin',
    'operating margin',
    'profit margin',
  ];

  // Only keep selected metric if provided, otherwise default to specific metrics
  const metricFiltered = selectedMetric
    ? filtered.filter(
      (item) =>
        (item.metric_type || '').toLowerCase() ===
        selectedMetric.toLowerCase()
    )
    : filtered.filter((item) =>
      DEFAULT_RATIO_METRICS.includes((item.metric_type || '').toLowerCase())
    );

  // 1. Collect all unique metric types from the filtered data
  const allMetricTypes = Array.from(
    new Set(
      metricFiltered
        .map((item) => item.metric_type || selectedMetric || 'Value')
        .filter(Boolean)
    )
  ).sort(); // Alphabetical sort ensures consistent series ordering

  const periodMap = new Map<string, Map<string, number>>();

  metricFiltered.forEach((item) => {
    const label = item.period_label || '';
    // if (!withinLastFiveYears(label)) return; // Removed to allow dynamic filtering

    const val = sanitizeNumber(item.metric_value);
    if (val === null) return;

    if (!periodMap.has(label)) periodMap.set(label, new Map());
    const metricName = item.metric_type || selectedMetric || 'Value';
    periodMap.get(label)!.set(metricName, val);
  });

  const chartData: GroupedBarChartDataPoint[] = Array.from(periodMap.entries())
    .map(([periodLabel, metricsMap]) => {
      const values: number[] = [];
      const labels: string[] = [];

      // Iterate through the FIXED sorted list of metrics to ensure series consistency
      allMetricTypes.forEach((metric) => {
        const val = metricsMap.get(metric);
        // Default to 0 if metric is missing for this period (keeps alignment)
        values.push(val !== undefined ? val : 0);
        labels.push(metric);
      });

      return {
        quarter: periodLabel,
        values,
        labels,
      };
    })
    // Only keep periods that have at least one non-zero value
    .filter((point) => point.values.some((v) => v !== 0))
    .sort((a, b) => sortPeriodLabel(a.quarter, b.quarter));

  if (chartData.length === 0) return null;

  const latest = chartData[chartData.length - 1];
  // Calculate current value based on the first metric (or aggregate? usually just one metric if selected, or first)
  // If "All" are selected, showing the first one as "Current Value" is a bit arbitrary but existing behavior likely did similar.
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



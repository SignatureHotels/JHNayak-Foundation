import { StocksCashDebtTrendAnalysis } from '@ef-workspace/shared-utility';
import { StackedBarChartData, StackedBarChartDataPoint } from './types';
import { FilterPeriod, matchesPeriodFilter } from './period-mapping';

const sanitizeNumber = (value: unknown): number | null => {
  if (typeof value === 'number') {
    return isNaN(value) ? null : value;
  }
  if (value === null || value === undefined) return null;
  const parsed = parseFloat(String(value).replace(/,/g, ''));
  return isNaN(parsed) ? null : parsed;
};

const sortByCapturedDateDesc = (
  a: { captured_date?: string | null },
  b: { captured_date?: string | null }
) =>
  new Date(b.captured_date || '').getTime() -
  new Date(a.captured_date || '').getTime();

const sortPeriodLabel = (a: string, b: string) => {
  // handles "2024-Q2", "2024", "TTM"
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

export const transformCashDebtChartData = (
  apiData: StocksCashDebtTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod
): StackedBarChartData | null => {
  if (!apiData || apiData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformCashDebtChartData: No API data provided');
    }
    return null;
  }

  const filtered = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filtered.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        'transformCashDebtChartData: No data matches period filter',
        {
          selectedPeriod,
          totalApiData: apiData.length,
          periodTypes: [...new Set(apiData.map((d) => d.period_type))],
        }
      );
    }
    return null;
  }

  // Normalize into map period_label -> { cash?, debt? }
  const periodMap = new Map<string, { cash?: number; debt?: number }>();

  const addValue = (label: string, metricType: string, value: number) => {
    if (!periodMap.has(label)) periodMap.set(label, {});
    const entry = periodMap.get(label)!;
    if (metricType.toLowerCase() === 'cash') {
      entry.cash = value;
    } else if (metricType.toLowerCase() === 'debt') {
      entry.debt = value;
    }
  };

  // Process data based on period selection
  if (selectedPeriod === 'Quarterly (TTM)') {
    const ttmData = filtered
      .filter((item) => item.period_type?.toLowerCase() === 'ttm')
      .sort(sortByCapturedDateDesc);

    const latestCash = ttmData.find(
      (d) => d.metric_type?.toLowerCase() === 'cash'
    );
    const latestDebt = ttmData.find(
      (d) => d.metric_type?.toLowerCase() === 'debt'
    );

    const cashVal = sanitizeNumber(latestCash?.metric_value);
    const debtVal = sanitizeNumber(latestDebt?.metric_value);

    if (cashVal === null && debtVal === null) return null;

    return {
      chartData: [
        {
          month: 'TTM',
          cash: cashVal ?? 0,
          debt: debtVal ?? 0,
        },
      ],
    };
  }

  const periodTypeTarget =
    selectedPeriod === 'Quarterly'
      ? 'quarterly'
      : selectedPeriod === 'Annually'
      ? 'annual'
      : '';

  const periodFiltered = filtered.filter((item) =>
    periodTypeTarget ? item.period_type?.toLowerCase() === periodTypeTarget : true
  );

  periodFiltered.forEach((item) => {
    const label = item.period_label || '';
    if (!withinLastFiveYears(label)) return;
    const val = sanitizeNumber(item.metric_value);
    if (val === null) return; // skip NaN/invalid
    addValue(label, item.metric_type || '', val);
  });

  const chartData: StackedBarChartDataPoint[] = Array.from(
    periodMap.entries()
  )
    .map(([label, { cash = 0, debt = 0 }]) => ({
      month: label,
      cash,
      debt,
    }))
    .sort((a, b) => sortPeriodLabel(a.month, b.month));

  if (chartData.length === 0) return null;

  return { chartData };
};



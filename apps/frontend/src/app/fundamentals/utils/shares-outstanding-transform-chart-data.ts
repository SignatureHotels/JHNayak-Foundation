import { StocksSharesOutstandingTrendAnalysis } from '@ef-workspace/shared-utility';
import { GroupedBarChartData, GroupedBarChartDataPoint } from './types';
import { FilterPeriod, matchesPeriodFilter } from './period-mapping';

const parseSharesOutstanding = (
  raw: unknown
): number | null => {
  if (typeof raw === 'number') return raw;
  if (raw === null || raw === undefined) return null;
  const sanitized = String(raw).replace(/,/g, '');
  const parsed = parseFloat(sanitized);
  return isNaN(parsed) ? null : parsed;
};

const sortByCapturedDateDesc = (
  a: { captured_date?: string | null },
  b: { captured_date?: string | null }
) =>
  new Date(b.captured_date || '').getTime() -
  new Date(a.captured_date || '').getTime();

const sortQuarterLabels = (a: string, b: string) => {
  const parseQuarter = (q: string): { year: number; quarter: number } => {
    const match = q.match(/(\d{4})-Q(\d+)/);
    return match
      ? { year: parseInt(match[1], 10), quarter: parseInt(match[2], 10) }
      : { year: 0, quarter: 0 };
  };

  const aParsed = parseQuarter(a);
  const bParsed = parseQuarter(b);

  return aParsed.year !== bParsed.year
    ? aParsed.year - bParsed.year
    : aParsed.quarter - bParsed.quarter;
};

const filterLastFiveYears = (label: string): boolean => {
  const currentYear = new Date().getFullYear();
  const cutoffYear = currentYear - 5;
  const match = label.match(/(\d{4})-Q\d+/) || label.match(/^(\d{4})$/);
  if (!match) return true; // keep unparseable labels
  const year = parseInt(match[1], 10);
  return year >= cutoffYear;
};

export const transformSharesOutstandingChartData = (
  apiData: StocksSharesOutstandingTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod
): GroupedBarChartData | null => {
  if (!apiData || apiData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformSharesOutstandingChartData: No API data provided');
    }
    return null;
  }

  const filteredData = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filteredData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        'transformSharesOutstandingChartData: No data matches period filter',
        {
          selectedPeriod,
          totalApiData: apiData.length,
          periodTypes: [...new Set(apiData.map((d) => d.period_type))],
        }
      );
    }
    return null;
  }

  // TTM: pick latest per metric_type
  if (selectedPeriod === 'Quarterly (TTM)') {
    const ttmData = filteredData
      .filter((item) => item.period_type?.toLowerCase() === 'ttm')
      .sort(sortByCapturedDateDesc);

    if (ttmData.length === 0) return null;

    const metricGroups = new Map<string, StocksSharesOutstandingTrendAnalysis[]>();
    ttmData.forEach((item) => {
      const key = item.metric_type || '';
      if (!metricGroups.has(key)) {
        metricGroups.set(key, []);
      }
      metricGroups.get(key)!.push(item);
    });

    const values: number[] = [];
    const labels: string[] = [];

    Array.from(metricGroups.entries()).forEach(([metricType, items]) => {
      const latest = items.sort(sortByCapturedDateDesc)[0];
      const parsed = parseSharesOutstanding(latest.shares_outstanding);
      if (parsed === null) return;
      values.push(parsed);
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

  // Quarterly: group by period_label then metric_type
  if (selectedPeriod === 'Quarterly') {
    const quarterlyData = filteredData.filter(
      (item) => item.period_type?.toLowerCase() === 'quarterly'
    );

    if (quarterlyData.length === 0) return null;

    const periodGroups = new Map<string, Map<string, StocksSharesOutstandingTrendAnalysis[]>>();

    quarterlyData.forEach((item) => {
      const periodKey = item.period_label || '';
      if (!periodGroups.has(periodKey)) {
        periodGroups.set(periodKey, new Map());
      }

      const metricKey = item.metric_type || '';
      const metricMap = periodGroups.get(periodKey)!;
      if (!metricMap.has(metricKey)) {
        metricMap.set(metricKey, []);
      }
      metricMap.get(metricKey)!.push(item);
    });

    const chartData: GroupedBarChartDataPoint[] = Array.from(
      periodGroups.entries()
    )
      .map(([periodLabel, metricMap]) => {
        const values: number[] = [];
        const labels: string[] = [];

        Array.from(metricMap.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .forEach(([metricType, items]) => {
            const latest = items.sort(sortByCapturedDateDesc)[0];
            const parsed = parseSharesOutstanding(latest.shares_outstanding);
            if (parsed === null) return;
            values.push(parsed);
            labels.push(metricType);
          });

        return { quarter: periodLabel, values, labels };
      })
      .filter((point) => point.values.length > 0)
      .sort((a, b) => sortQuarterLabels(a.quarter, b.quarter))
      .filter((point) => filterLastFiveYears(point.quarter));

    if (chartData.length === 0) return null;

    const latest = chartData[chartData.length - 1];
    const currentValue = latest.values[0] || 0;
    const valueChange =
      chartData.length > 1
        ? (() => {
            const prev = chartData[chartData.length - 2];
            const prevValue = prev.values[0] || 0;
            return prevValue !== 0
              ? ((currentValue - prevValue) / prevValue) * 100
              : 0;
          })()
        : 0;

    return { currentValue, valueChange, chartData };
  }

  // Annually: group by year label then metric_type
  if (selectedPeriod === 'Annually') {
    const annualData = filteredData.filter(
      (item) => item.period_type?.toLowerCase() === 'annual'
    );

    if (annualData.length === 0) return null;

    const yearGroups = new Map<string, Map<string, StocksSharesOutstandingTrendAnalysis[]>>();

    annualData.forEach((item) => {
      const yearKey = item.period_label || '';
      if (!yearGroups.has(yearKey)) {
        yearGroups.set(yearKey, new Map());
      }

      const metricKey = item.metric_type || '';
      const metricMap = yearGroups.get(yearKey)!;
      if (!metricMap.has(metricKey)) {
        metricMap.set(metricKey, []);
      }
      metricMap.get(metricKey)!.push(item);
    });

    const chartData: GroupedBarChartDataPoint[] = Array.from(
      yearGroups.entries()
    )
      .map(([yearLabel, metricMap]) => {
        const values: number[] = [];
        const labels: string[] = [];

        Array.from(metricMap.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .forEach(([metricType, items]) => {
            const latest = items.sort(sortByCapturedDateDesc)[0];
            const parsed = parseSharesOutstanding(latest.shares_outstanding);
            if (parsed === null) return;
            values.push(parsed);
            labels.push(metricType);
          });

        return { quarter: yearLabel, values, labels };
      })
      .filter((point) => point.values.length > 0)
      .sort((a, b) => parseInt(a.quarter, 10) - parseInt(b.quarter, 10))
      .filter((point) => filterLastFiveYears(point.quarter));

    if (chartData.length === 0) return null;

    const latest = chartData[chartData.length - 1];
    const currentValue = latest.values[0] || 0;
    const valueChange =
      chartData.length > 1
        ? (() => {
            const prev = chartData[chartData.length - 2];
            const prevValue = prev.values[0] || 0;
            return prevValue !== 0
              ? ((currentValue - prevValue) / prevValue) * 100
              : 0;
          })()
        : 0;

    return { currentValue, valueChange, chartData };
  }

  return null;
};



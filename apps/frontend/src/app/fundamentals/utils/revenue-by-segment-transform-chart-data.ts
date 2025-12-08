import { StocksRevenueBySegmentTrendAnalysis } from '@ef-workspace/shared-utility';
import { RevenueBySegmentData, RevenueBySegmentDataPoint } from './types';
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

export const transformRevenueBySegmentChartData = (
  apiData: StocksRevenueBySegmentTrendAnalysis[] | undefined,
  selectedPeriod: FilterPeriod
): RevenueBySegmentData | null => {
  if (!apiData || apiData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('transformRevenueBySegmentChartData: No API data provided');
    }
    return null;
  }

  const filtered = apiData.filter((item) =>
    matchesPeriodFilter(item.period_type, item.period_label, selectedPeriod)
  );

  if (filtered.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        'transformRevenueBySegmentChartData: No data matches period filter',
        {
          selectedPeriod,
          totalApiData: apiData.length,
          periodTypes: [...new Set(apiData.map((d) => d.period_type))],
        }
      );
    }
    return null;
  }

  const periodMap = new Map<
    string,
    {
      automotive: number;
      dataCenter: number;
      gaming: number;
      professionalVisualization: number;
    }
  >();

  filtered.forEach((item) => {
    const label = item.period_label || '';
    if (!withinLastFiveYears(label)) return;
    const val = sanitizeNumber(item.revenue);
    if (val === null) return;

    if (!periodMap.has(label)) {
      periodMap.set(label, {
        automotive: 0,
        dataCenter: 0,
        gaming: 0,
        professionalVisualization: 0,
      });
    }
    const entry = periodMap.get(label)!;
    const segment = (item.revenue_segment || '').toLowerCase();
    if (segment.includes('auto')) entry.automotive += val;
    else if (segment.includes('data')) entry.dataCenter += val;
    else if (segment.includes('game')) entry.gaming += val;
    else if (segment.includes('visual')) entry.professionalVisualization += val;
  });

  const chartData: RevenueBySegmentDataPoint[] = Array.from(periodMap.entries())
    .map(([month, values]) => ({
      month,
      ...values,
    }))
    .sort((a, b) => sortPeriodLabel(a.month, b.month));

  if (chartData.length === 0) return null;

  return { chartData };
};



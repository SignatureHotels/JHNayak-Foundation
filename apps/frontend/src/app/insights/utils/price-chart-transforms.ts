import { RealTimePriceRecord, StockChartMetadata } from '../../../api/insights/insights';

export interface PriceChartPoint {
  time: Date;
  stock?: number;
  peer?: number;
  benchmark?: number;
  forex?: number;
  stockChange?: number;
  peerChange?: number;
  benchmarkChange?: number;
  forexChange?: number;
}

const parseDate = (value: string): Date => new Date(value.replace(' ', 'T') + 'Z');

const buildSeriesMap = (
  bySymbol: Record<string, RealTimePriceRecord[]>,
  meta: StockChartMetadata
) => {
  const firstForex = meta.forex_pairs?.[0];
  return {
    stock: bySymbol[meta.stock_ticker],
    peer: bySymbol[meta.peer_ticker],
    benchmark: bySymbol[meta.benchmark_ticker],
    forex: firstForex ? bySymbol[firstForex] : undefined,
  };
};

const collectTimestamps = (seriesMap: Record<string, RealTimePriceRecord[] | undefined>) => {
  const timestamps = new Set<string>();
  Object.values(seriesMap).forEach((records) => {
    records?.forEach((r) => timestamps.add(r.date));
  });
  return Array.from(timestamps)
    .map((d) => parseDate(d))
    .sort((a, b) => a.getTime() - b.getTime());
};

const getValueAt = (records: RealTimePriceRecord[] | undefined, date: Date) => {
  if (!records) return undefined;
  const match = records.find((r) => parseDate(r.date).getTime() === date.getTime());
  return match?.close;
};

export const transformRealtimeToChart = (
  bySymbol: Record<string, RealTimePriceRecord[]>,
  meta: StockChartMetadata,
  limitMinutes = 120
): PriceChartPoint[] => {
  const seriesMap = buildSeriesMap(bySymbol, meta);
  const timestamps = collectTimestamps(seriesMap);

  // Keep only the latest N minutes
  const limitedTimestamps =
    limitMinutes > 0 && timestamps.length > limitMinutes
      ? timestamps.slice(timestamps.length - limitMinutes)
      : timestamps;

  let prev: Partial<PriceChartPoint> = {};

  return limitedTimestamps.map((t) => {
    const stock = getValueAt(seriesMap.stock, t);
    const peer = getValueAt(seriesMap.peer, t);
    const benchmark = getValueAt(seriesMap.benchmark, t);
    const forex = getValueAt(seriesMap.forex, t);

    const point: PriceChartPoint = {
      time: t,
      stock,
      peer,
      benchmark,
      forex,
      stockChange:
        stock !== undefined && prev.stock !== undefined ? stock - prev.stock : undefined,
      peerChange: peer !== undefined && prev.peer !== undefined ? peer - prev.peer : undefined,
      benchmarkChange:
        benchmark !== undefined && prev.benchmark !== undefined
          ? benchmark - prev.benchmark
          : undefined,
      forexChange:
        forex !== undefined && prev.forex !== undefined ? forex - prev.forex : undefined,
    };

    prev = { stock, peer, benchmark, forex };
    return point;
  });
};

const defaultRange = { min: 0, max: 1 };

const addPadding = (min: number, max: number, padPercent = 0.05) => {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return defaultRange;
  if (min === max) {
    const pad = Math.abs(min || 1) * padPercent || 0.1;
    return { min: min - pad, max: max + pad };
  }
  const span = max - min;
  const pad = span * padPercent;
  return { min: min - pad, max: max + pad };
};

export const calculatePriceRange = (
  data: PriceChartPoint[],
  visibleKeys: Array<'stock' | 'peer' | 'benchmark' | 'forex'>
) => {
  const values: number[] = [];
  data.forEach((p) => {
    visibleKeys.forEach((key) => {
      const v = p[key];
      if (typeof v === 'number') values.push(v);
    });
  });
  if (values.length === 0) return defaultRange;
  const min = Math.min(...values);
  const max = Math.max(...values);
  return addPadding(min, max);
};

export const calculateChangeRange = (
  data: PriceChartPoint[],
  visibleKeys: Array<'stockChange' | 'peerChange' | 'benchmarkChange' | 'forexChange'>
) => {
  const values: number[] = [];
  data.forEach((p) => {
    visibleKeys.forEach((key) => {
      const v = p[key];
      if (typeof v === 'number') values.push(v);
    });
  });
  if (values.length === 0) return defaultRange;
  const min = Math.min(...values);
  const max = Math.max(...values);
  return addPadding(min, max, 0.1);
};



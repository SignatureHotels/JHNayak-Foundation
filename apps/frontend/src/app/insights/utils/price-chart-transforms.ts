import {
  RealTimePriceRecord,
  StockChartMetadata,
} from '../../../api/insights/insights';

export interface PriceChartPoint {
  time: Date;
  stock?: number;
  peer?: number;
  benchmark?: number;
  forex?: number;
  marketIndex?: number;
  volume?: number;
  afterMarketVolume?: number; // After-market volume (separate from regular volume)
  stockChange?: number;
  peerChange?: number;
  benchmarkChange?: number;
  forexChange?: number;
  marketIndexChange?: number;
  isAfterMarket?: boolean; // Flag to indicate after-market data
  isEodClose?: boolean; // Official same-day EOD close appended after 1m bars
}

type HistoricalSeries = Array<{
  date: string;
  close?: number | string | null;
  volume?: number | string | null;
}>;

const parseDate = (value: string): Date =>
  new Date(value.replace(' ', 'T'));
const parseEodDate = (value: string): Date => new Date(`${value}T00:00:00Z`);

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

const collectTimestamps = (
  seriesMap: Record<string, RealTimePriceRecord[] | undefined>
) => {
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
  const match = records.find(
    (r) => parseDate(r.date).getTime() === date.getTime()
  );
  return match?.close;
};

const getRecordAt = (
  records: RealTimePriceRecord[] | undefined,
  date: Date
) => {
  if (!records) return undefined;
  return records.find((r) => parseDate(r.date).getTime() === date.getTime());
};

export const transformRealtimeToChart = (
  bySymbol: Record<string, RealTimePriceRecord[]>,
  meta: StockChartMetadata,
  limitMinutes = 120,
  marketIndexTicker?: string
): PriceChartPoint[] => {
  const seriesMap = {
    ...buildSeriesMap(bySymbol, meta),
    marketIndex: marketIndexTicker ? bySymbol[marketIndexTicker] : undefined,
  };
  const timestamps = collectTimestamps(seriesMap);

  // Keep only the latest N minutes
  const limitedTimestamps =
    limitMinutes > 0 && timestamps.length > limitMinutes
      ? timestamps.slice(timestamps.length - limitMinutes)
      : timestamps;

  let prev: Partial<PriceChartPoint> = {};

  return limitedTimestamps.map((t) => {
    const stockRecord = getRecordAt(seriesMap.stock, t);
    const stock = stockRecord?.close;

    const peer = getValueAt(seriesMap.peer, t);
    const benchmark = getValueAt(seriesMap.benchmark, t);
    const forex = getValueAt(seriesMap.forex, t);
    const marketIndex = getValueAt(seriesMap.marketIndex, t);

    const point: PriceChartPoint = {
      time: t,
      stock,
      peer,
      benchmark,
      forex,
      marketIndex,
      volume: stockRecord?.volume,
      stockChange:
        stock !== undefined && prev.stock !== undefined
          ? stock - prev.stock
          : undefined,
      peerChange:
        peer !== undefined && prev.peer !== undefined
          ? peer - prev.peer
          : undefined,
      benchmarkChange:
        benchmark !== undefined && prev.benchmark !== undefined
          ? benchmark - prev.benchmark
          : undefined,
      forexChange:
        forex !== undefined && prev.forex !== undefined
          ? forex - prev.forex
          : undefined,
      marketIndexChange:
        marketIndex !== undefined && prev.marketIndex !== undefined
          ? marketIndex - prev.marketIndex
          : undefined,
    };

    prev = { stock, peer, benchmark, forex, marketIndex };
    return point;
  });
};

export const transformHistoricalEodToChart = (
  bySymbol: Record<string, HistoricalSeries | undefined>,
  meta: StockChartMetadata,
  startDate?: Date,
  marketIndexTicker?: string
): PriceChartPoint[] => {
  const seriesMap: {
    stock?: HistoricalSeries;
    peer?: HistoricalSeries;
    benchmark?: HistoricalSeries;
    forex?: HistoricalSeries;
    marketIndex?: HistoricalSeries;
  } = {
    stock: bySymbol[meta.stock_ticker],
    peer: bySymbol[meta.peer_ticker],
    benchmark: bySymbol[meta.benchmark_ticker],
    forex: meta.forex_pairs?.[0] ? bySymbol[meta.forex_pairs[0]] : undefined,
    marketIndex: marketIndexTicker ? bySymbol[marketIndexTicker] : undefined,
  };

  // Cap at today to ensure we only show data from NOW backwards
  const today = new Date();
  today.setHours(23, 59, 59, 999); // End of today

  const allDates = new Set<number>();
  Object.values(seriesMap).forEach((records) => {
    (records as HistoricalSeries | undefined)?.forEach((r) => {
      const d = r.date ? parseEodDate(r.date) : null;
      if (d && (!startDate || d >= startDate) && d <= today) {
        allDates.add(d.getTime());
      }
    });
  });

  const dateList = Array.from(allDates)
    .map((t) => new Date(t))
    .sort((a, b) => a.getTime() - b.getTime());

  const toMap = (records?: HistoricalSeries) => {
    const map = new Map<number, { close: number; volume: number }>();
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of today

    records?.forEach((r) => {
      if (!r.date || r.close == null) return;
      const d = parseEodDate(r.date);
      if (Number.isNaN(d.getTime())) return;
      if (startDate && d < startDate) return;
      if (d > today) return; // Don't include future dates
      const closeVal =
        typeof r.close === 'number'
          ? r.close
          : typeof r.close === 'string'
            ? parseFloat(r.close)
            : NaN;
      const volumeVal =
        r.volume != null
          ? typeof r.volume === 'number'
            ? r.volume
            : typeof r.volume === 'string'
              ? parseFloat(r.volume)
              : NaN
          : NaN;
      if (!Number.isNaN(closeVal))
        map.set(d.getTime(), {
          close: closeVal,
          volume: Number.isNaN(volumeVal) ? 0 : volumeVal,
        });
    });
    return map;
  };

  const stockMap = toMap(bySymbol[meta.stock_ticker]);
  const peerMap = toMap(bySymbol[meta.peer_ticker]);
  const benchmarkMap = toMap(bySymbol[meta.benchmark_ticker]);
  const forexMap = meta.forex_pairs?.[0]
    ? toMap(bySymbol[meta.forex_pairs[0]])
    : undefined;
  const marketIndexMap = marketIndexTicker
    ? toMap(bySymbol[marketIndexTicker])
    : undefined;

  let prev: Partial<PriceChartPoint> = {};

  return dateList.map((d) => {
    const t = d.getTime();
    const stockData = stockMap.get(t);
    const peerData = peerMap.get(t);
    const benchmarkData = benchmarkMap.get(t);
    const forexData = forexMap?.get(t);
    const marketIndexData = marketIndexMap?.get(t);

    const point: PriceChartPoint = {
      time: d,
      stock: stockData?.close,
      peer: peerData?.close,
      benchmark: benchmarkData?.close,
      forex: forexData?.close,
      marketIndex: marketIndexData?.close,
      volume: stockData?.volume || 0,
      stockChange:
        stockData?.close !== undefined && prev.stock !== undefined
          ? stockData.close - prev.stock
          : undefined,
      peerChange:
        peerData?.close !== undefined && prev.peer !== undefined
          ? peerData.close - prev.peer
          : undefined,
      benchmarkChange:
        benchmarkData?.close !== undefined && prev.benchmark !== undefined
          ? benchmarkData.close - prev.benchmark
          : undefined,
      forexChange:
        forexData?.close !== undefined && prev.forex !== undefined
          ? forexData.close - prev.forex
          : undefined,
      marketIndexChange:
        marketIndexData?.close !== undefined && prev.marketIndex !== undefined
          ? marketIndexData.close - prev.marketIndex
          : undefined,
    };

    prev = {
      stock: stockData?.close,
      peer: peerData?.close,
      benchmark: benchmarkData?.close,
      forex: forexData?.close,
      marketIndex: marketIndexData?.close,
    };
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
  visibleKeys: Array<
    'stockChange' | 'peerChange' | 'benchmarkChange' | 'forexChange'
  >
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

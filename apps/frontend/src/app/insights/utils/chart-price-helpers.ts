import { RealTimePriceRecord } from '../../../api/insights/insights';
import { PriceChartPoint } from './price-chart-transforms';

export type AfterMarketDataRecord = {
  date: string;
  off_market_price: number;
  off_market_volume: number;
};

const pad = (value: number) => String(value).padStart(2, '0');

export const getLocalDateKey = (date: Date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const hasRealtimeRowsForDate = (
  realtimeBySymbol: Record<string, RealTimePriceRecord[]> | undefined,
  symbol: string | undefined,
  dateKey = getLocalDateKey()
) => {
  if (!symbol) return false;
  const records = realtimeBySymbol?.[symbol];
  if (!Array.isArray(records) || records.length === 0) return false;
  return records.some((record) => String(record.date || '').startsWith(dateKey));
};

export const getLatestRealtimeDateKey = (
  realtimeBySymbol: Record<string, RealTimePriceRecord[]> | undefined,
  symbol: string | undefined
) => {
  if (!symbol) return undefined;
  const records = realtimeBySymbol?.[symbol];
  if (!Array.isArray(records) || records.length === 0) return undefined;

  return records
    .map((record) => String(record.date || '').slice(0, 10))
    .filter(Boolean)
    .sort()
    .pop();
};

export const getLatestEodDateKey = (
  eodBySymbol: Record<string, unknown> | undefined,
  symbol: string | undefined
): string | undefined => {
  if (!symbol || !eodBySymbol) return undefined;
  const rows = eodBySymbol[symbol];
  if (!Array.isArray(rows) || rows.length === 0) return undefined;

  return rows
    .map((row: { date?: string }) => String(row.date || '').slice(0, 10))
    .filter(Boolean)
    .sort()
    .pop();
};

/** 1D chart session: today when 1-min bars exist; otherwise last session with bars. */
export const resolveChartSessionDateKey = ({
  realtimeBySymbol,
  eodBySymbol,
  symbol,
  tradingDateKey,
}: {
  realtimeBySymbol?: Record<string, RealTimePriceRecord[]>;
  eodBySymbol?: Record<string, unknown>;
  symbol?: string;
  tradingDateKey?: string;
}): string | undefined => {
  if (
    tradingDateKey &&
    symbol &&
    hasRealtimeRowsForDate(realtimeBySymbol, symbol, tradingDateKey)
  ) {
    return tradingDateKey;
  }
  const latestRealtime = getLatestRealtimeDateKey(realtimeBySymbol, symbol);
  if (latestRealtime) return latestRealtime;
  return getLatestEodDateKey(eodBySymbol, symbol);
};

const buildDateKey = (value: Date | string) => {
  const date = typeof value === 'string' ? new Date(value.replace(' ', 'T')) : value;
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate()
  )}`;
};

export const buildNextMinutePricePointTime = (
  latestIntradayTime?: Date | string | null,
  fallbackDate: Date = new Date()
): Date => {
  const parsedLatest =
    typeof latestIntradayTime === 'string'
      ? new Date(latestIntradayTime.replace(' ', 'T'))
      : latestIntradayTime;

  if (parsedLatest && !Number.isNaN(parsedLatest.getTime())) {
    const nextMinute = new Date(parsedLatest);
    nextMinute.setSeconds(0, 0);
    nextMinute.setMinutes(nextMinute.getMinutes() + 1);
    return nextMinute;
  }

  const fallback = new Date(fallbackDate);
  fallback.setHours(16, 0, 0, 0);
  return fallback;
};

export const buildAfterMarketDataMap = (
  afterMarketData: AfterMarketDataRecord[]
): Map<string, AfterMarketDataRecord> => {
  const map = new Map<string, AfterMarketDataRecord>();

  [...afterMarketData]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .forEach((am) => {
      map.set(buildDateKey(am.date), am);
    });

  return map;
};

export const mergeAfterMarketPricePoints = <T extends { time: Date }>(
  points: T[],
  afterMarketData: AfterMarketDataRecord[],
  priceKey: string,
  volumeKey?: string,
  defaultFields?: Record<string, unknown>
): T[] => {
  if (!Array.isArray(afterMarketData) || afterMarketData.length === 0) {
    return [...points];
  }

  const afterMarketMap = buildAfterMarketDataMap(afterMarketData);
  const mergedPoints = [...points];

  // Walk backward so the latest same-day point is updated first.
  for (let i = mergedPoints.length - 1; i >= 0; i--) {
    const point = mergedPoints[i];
    const pointDateKey = buildDateKey(point.time);
    const amData = afterMarketMap.get(pointDateKey);

    if (!amData) continue;

    afterMarketMap.delete(pointDateKey);

    const amTime = new Date(amData.date);
    amTime.setHours(23, 59, 59, 999);

    mergedPoints[i] = {
      ...point,
      time: amTime,
      [priceKey]: amData.off_market_price,
      isAfterMarket: true,
      ...(volumeKey ? { [volumeKey]: amData.off_market_volume } : {}),
      ...defaultFields,
    } as T;
  }

  const lastTime =
    mergedPoints.length > 0 ? mergedPoints[mergedPoints.length - 1].time.getTime() : 0;

  const appendedPoints = Array.from(afterMarketMap.values())
    .map((amData) => {
      const amTime = new Date(amData.date);
      amTime.setHours(23, 59, 59, 999);
      return { amData, amTime };
    })
    .filter(({ amTime }) => amTime.getTime() > lastTime)
    .sort((a, b) => a.amTime.getTime() - b.amTime.getTime())
    .map(({ amData, amTime }) => ({
      time: amTime,
      [priceKey]: amData.off_market_price,
      isAfterMarket: true,
      ...(volumeKey ? { [volumeKey]: amData.off_market_volume } : {}),
      ...defaultFields,
    } as unknown as T));

  const merged = mergedPoints.concat(appendedPoints);
  return merged.sort((a, b) => a.time.getTime() - b.time.getTime());
};

export const mergeLatestRealtimePoint = <T extends { time: Date }>(
  points: T[],
  latestRecord: RealTimePriceRecord,
  priceKey: string,
  volumeKey?: string,
  extraFields?: Record<string, unknown>
): T[] => {
  const updatedPoints = [...points];
  const latestRealTime = new Date(latestRecord.date.replace(' ', 'T'));
  const lastIndex = updatedPoints.length - 1;
  const lastPoint = updatedPoints[lastIndex];

  if (lastPoint) {
    const isSameDay =
      buildDateKey(lastPoint.time) === buildDateKey(latestRealTime);

    if (isSameDay) {
      updatedPoints[lastIndex] = {
        ...lastPoint,
        time: latestRealTime,
        [priceKey]: latestRecord.close,
        ...(volumeKey
          ? {
            [volumeKey]: Math.max(
              Number((lastPoint as any)[volumeKey]) || 0,
              Number(latestRecord.volume) || 0
            ),
          }
          : {}),
      } as T;
      return updatedPoints;
    }

    if (latestRealTime.getTime() > lastPoint.time.getTime()) {
      updatedPoints.push({
        time: latestRealTime,
        [priceKey]: latestRecord.close,
        ...(volumeKey ? { [volumeKey]: latestRecord.volume } : {}),
        ...extraFields,
      } as T);
      return updatedPoints;
    }

    return updatedPoints;
  }

  updatedPoints.push({
    time: latestRealTime,
    [priceKey]: latestRecord.close,
    ...(volumeKey ? { [volumeKey]: latestRecord.volume } : {}),
    ...extraFields,
  } as T);

  return updatedPoints;
};

export const getLatestRealtimeRecord = (
  realtimeBySymbol: Record<string, RealTimePriceRecord[]> | undefined,
  symbol: string
): RealTimePriceRecord | undefined => {
  const rawRecords = realtimeBySymbol?.[symbol];
  if (!Array.isArray(rawRecords) || rawRecords.length === 0) return undefined;
  return [...rawRecords]
    .sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )
    .pop();
};

export const enforceLatestAfterMarketFinalPoint = <T extends { time: Date }>(
  points: T[],
  afterMarketData: AfterMarketDataRecord[],
  priceKey: string,
  volumeKey?: string,
  defaultFields?: Record<string, unknown>
): T[] => {
  if (!Array.isArray(afterMarketData) || afterMarketData.length === 0) {
    return [...points];
  }

  const latestAfterMarket = [...afterMarketData]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .pop();

  if (!latestAfterMarket) return [...points];
  const latestAmTime = new Date(latestAfterMarket.date);
  latestAmTime.setHours(23, 59, 59, 999);
  const updatedPoints = [...points];
  const lastIndex = updatedPoints.length - 1;
  const lastPoint = updatedPoints[lastIndex];

  if (!lastPoint) {
    updatedPoints.push({
      time: latestAmTime,
      [priceKey]: latestAfterMarket.off_market_price,
      isAfterMarket: true,
      ...(volumeKey ? { [volumeKey]: latestAfterMarket.off_market_volume } : {}),
      ...defaultFields,
    } as unknown as T);
    return updatedPoints;
  }

  const lastPointDateKey = buildDateKey(lastPoint.time);
  const latestAmDateKey = buildDateKey(latestAmTime);

  if (lastPointDateKey === latestAmDateKey) {
    updatedPoints[lastIndex] = {
      ...lastPoint,
      time: latestAmTime,
      [priceKey]: latestAfterMarket.off_market_price,
      isAfterMarket: true,
      ...(volumeKey ? { [volumeKey]: latestAfterMarket.off_market_volume } : {}),
      ...defaultFields,
    } as T;
    return updatedPoints;
  }

  if (latestAmTime.getTime() > lastPoint.time.getTime()) {
    updatedPoints.push({
      time: latestAmTime,
      [priceKey]: latestAfterMarket.off_market_price,
      isAfterMarket: true,
      ...(volumeKey ? { [volumeKey]: latestAfterMarket.off_market_volume } : {}),
      ...defaultFields,
    } as unknown as T);
  }

  return updatedPoints;
};

export const getTodayEodCloseForDateKey = (
  eodSeries:
    | Array<{ date?: string; close?: number | string | null }>
    | undefined,
  dateKey: string
): number | undefined => {
  if (!eodSeries?.length || !dateKey) return undefined;

  const row = eodSeries.find(
    (entry) =>
      entry.date === dateKey || String(entry.date ?? '').startsWith(dateKey)
  );
  if (!row || row.close == null) return undefined;

  const close =
    typeof row.close === 'number' ? row.close : parseFloat(String(row.close));
  return Number.isFinite(close) ? close : undefined;
};

export const intradayCloseDiffersFromEod = (
  lastIntradayClose: number | undefined,
  eodClose: number | undefined,
  epsilon = 0.000001
): boolean => {
  if (eodClose === undefined) return false;
  if (lastIntradayClose === undefined) return true;
  return Math.abs(lastIntradayClose - eodClose) > epsilon;
};

export const buildSessionCloseTime = (
  dateKey: string,
  closeHour: number,
  closeMinute: number
): Date => new Date(`${dateKey} ${pad(closeHour)}:${pad(closeMinute)}:00`);

/**
 * When FMP 1m bars lag behind same-day EOD (e.g. last 1m close 0.150 vs EOD 0.165),
 * append the official EOD close at exchange session end so the 1-day chart matches the card.
 */
export const mergeTodayEodClosePoint = (
  points: PriceChartPoint[],
  eodClose: number,
  dateKey: string,
  sessionClose: [number, number] = [16, 0]
): PriceChartPoint[] => {
  const closeTime = buildSessionCloseTime(
    dateKey,
    sessionClose[0],
    sessionClose[1]
  );
  const updated = [...points];
  const lastIndex = updated.length - 1;
  const last = updated[lastIndex];

  if (!last) {
    return [{ time: closeTime, stock: eodClose, isEodClose: true }];
  }

  const prevStock = typeof last.stock === 'number' ? last.stock : undefined;

  if (closeTime.getTime() > last.time.getTime()) {
    updated.push({
      time: closeTime,
      stock: eodClose,
      stockChange: prevStock !== undefined ? eodClose - prevStock : undefined,
      isEodClose: true,
    });
    return updated;
  }

  updated[lastIndex] = {
    ...last,
    time: closeTime,
    stock: eodClose,
    stockChange: prevStock !== undefined ? eodClose - prevStock : last.stockChange,
    isEodClose: true,
  };
  return updated;
};

export const buildTodayBaselinePoint = <T extends { time: Date }>(
  priceKey: string,
  price: number,
  extraFields?: Record<string, unknown>
): T => {
  const baselineTime = new Date();
  baselineTime.setHours(0, 0, 0, 0);
  return {
    time: baselineTime,
    [priceKey]: price,
    ...extraFields,
  } as unknown as T;
};

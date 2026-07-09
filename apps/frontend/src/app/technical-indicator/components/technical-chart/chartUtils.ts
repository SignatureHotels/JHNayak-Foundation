import type { SessionDef } from '../../../portfolio/utils/equityMarketSession';
import type { AutoPriceLevel, ChartCandle } from './types';

export const toFiniteNumber = (value: number | string | null | undefined) => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : null;
};

export const formatPrice = (value: number | null | undefined) =>
  value === null || value === undefined
    ? '--'
    : value.toFixed(value < 1 ? 5 : 2);

export const formatSignedNumber = (value: number) => {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(Math.abs(value) < 1 ? 5 : 2)}`;
};

export const formatSignedPercent = (value: number) => {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}`;
};

export const formatVolume = (value: number | null | undefined) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '--';
  }

  if (value >= 1_000_000) {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 2,
    }).format(value);
  }

  return new Intl.NumberFormat('en-US').format(value);
};

export const getAverageClose = (candles: ChartCandle[], length: number) => {
  if (candles.length < length) return null;

  const slice = candles.slice(-length);
  const total = slice.reduce((sum, candle) => sum + Number(candle.close), 0);

  return total / slice.length;
};

/** Rolling SMA of close prices as [x, y] points (for chart line series). */
export const buildSmaSeries = (
  closeSeries: number[][],
  period: number
): number[][] => {
  if (closeSeries.length < period || period <= 0) return [];

  const points: number[][] = [];
  let rollingSum = 0;

  for (let index = 0; index < closeSeries.length; index += 1) {
    const close = Number(closeSeries[index][1]);
    if (!Number.isFinite(close)) continue;

    rollingSum += close;

    if (index >= period) {
      const drop = Number(closeSeries[index - period][1]);
      if (Number.isFinite(drop)) {
        rollingSum -= drop;
      }
    }

    if (index >= period - 1) {
      points.push([closeSeries[index][0], rollingSum / period]);
    }
  }

  return points;
};

export const normalizeCandle = (
  row: Record<string, unknown>
): ChartCandle | null => {
  const rawDate =
    typeof row.date === 'string'
      ? row.date
      : typeof row.label === 'string'
        ? row.label
        : '';
  const close = toFiniteNumber(row.close as number | string | null | undefined);
  const open =
    toFiniteNumber(row.open as number | string | null | undefined) ?? close;
  const high =
    toFiniteNumber(row.high as number | string | null | undefined) ?? close;
  const low =
    toFiniteNumber(row.low as number | string | null | undefined) ?? close;
  const volume =
    toFiniteNumber(row.volume as number | string | null | undefined) ?? 0;

  if (
    !rawDate ||
    open === null ||
    high === null ||
    low === null ||
    close === null
  ) {
    return null;
  }

  // Prefer an explicit YYYY-MM-DD prefix for EOD rows so candle dates stay
  // calendar-stable regardless of timezone serialization.
  const datePrefix = String(rawDate).trim().match(/^(\d{4}-\d{2}-\d{2})/);
  const hasIntradayTime = /[T ]\d{2}:\d{2}/.test(String(rawDate).trim());
  const date =
    hasIntradayTime && !/T00:00:00/.test(String(rawDate).trim())
      ? String(rawDate).trim()
      : datePrefix
        ? datePrefix[1]
        : String(rawDate).trim();

  return { date, open, high, low, close, volume };
};

export const getHistoricalChange = (candles: ChartCandle[]) => {
  const latest = candles[candles.length - 1];
  const previous = candles[candles.length - 2];

  if (!latest || !previous || previous.close === 0) {
    return { priceChange: 0, percentChange: 0 };
  }

  const priceChange = latest.close - previous.close;

  return {
    priceChange,
    percentChange: (priceChange / previous.close) * 100,
  };
};

type PriceLevelCluster = {
  price: number;
  touches: number;
  latestIndex: number;
};

const clusterPriceLevels = (
  candidates: Array<{ price: number; index: number }>,
  tolerance: number
) =>
  candidates.reduce<PriceLevelCluster[]>((clusters, candidate) => {
    const cluster = clusters.find(
      (item) => Math.abs(item.price - candidate.price) <= tolerance
    );

    if (!cluster) {
      clusters.push({
        price: candidate.price,
        touches: 1,
        latestIndex: candidate.index,
      });
      return clusters;
    }

    cluster.price =
      (cluster.price * cluster.touches + candidate.price) /
      (cluster.touches + 1);
    cluster.touches += 1;
    cluster.latestIndex = Math.max(cluster.latestIndex, candidate.index);

    return clusters;
  }, []);

const scorePriceLevel = (
  cluster: PriceLevelCluster,
  currentPrice: number,
  candleCount: number
) => {
  const recencyScore = candleCount > 1 ? cluster.latestIndex / candleCount : 0;
  const proximityScore =
    currentPrice > 0
      ? 1 / (1 + Math.abs(cluster.price - currentPrice) / currentPrice)
      : 0;

  return cluster.touches * 10 + recencyScore * 4 + proximityScore * 3;
};

export const getAutoSupportResistanceLevels = (
  candles: ChartCandle[]
): AutoPriceLevel[] => {
  if (candles.length < 4) return [];

  const highs = candles.map((candle) => candle.high);
  const lows = candles.map((candle) => candle.low);
  const highestHigh = Math.max(...highs);
  const lowestLow = Math.min(...lows);
  const range = highestHigh - lowestLow;
  const latestClose = candles[candles.length - 1]?.close;

  if (!Number.isFinite(range) || range <= 0 || !latestClose) {
    return [];
  }

  const tolerance = Math.max(range * 0.018, latestClose * 0.0025);
  const pivotWindow = candles.length > 80 ? 3 : 2;
  const resistanceCandidates: Array<{ price: number; index: number }> = [];
  const supportCandidates: Array<{ price: number; index: number }> = [];

  candles.forEach((candle, index) => {
    const start = Math.max(0, index - pivotWindow);
    const end = Math.min(candles.length, index + pivotWindow + 1);
    const nearbyCandles = candles.slice(start, end);
    const isSwingHigh = nearbyCandles.every(
      (nearbyCandle) => candle.high >= nearbyCandle.high
    );
    const isSwingLow = nearbyCandles.every(
      (nearbyCandle) => candle.low <= nearbyCandle.low
    );

    if (isSwingHigh) {
      resistanceCandidates.push({ price: candle.high, index });
    }

    if (isSwingLow) {
      supportCandidates.push({ price: candle.low, index });
    }
  });

  resistanceCandidates.push({
    price: highestHigh,
    index: highs.indexOf(highestHigh),
  });
  supportCandidates.push({
    price: lowestLow,
    index: lows.indexOf(lowestLow),
  });

  const getBestLevel = (
    clusters: PriceLevelCluster[],
    type: AutoPriceLevel['type']
  ) => {
    const directionalClusters = clusters.filter((cluster) =>
      type === 'resistance'
        ? cluster.price >= latestClose - tolerance
        : cluster.price <= latestClose + tolerance
    );
    const candidateClusters =
      directionalClusters.length > 0 ? directionalClusters : clusters;
    const bestCluster = [...candidateClusters].sort(
      (a, b) =>
        scorePriceLevel(b, latestClose, candles.length) -
        scorePriceLevel(a, latestClose, candles.length)
    )[0];

    return bestCluster
      ? {
        type,
        price: bestCluster.price,
        touches: bestCluster.touches,
      }
      : null;
  };

  const resistance = getBestLevel(
    clusterPriceLevels(resistanceCandidates, tolerance),
    'resistance'
  );
  const support = getBestLevel(
    clusterPriceLevels(supportCandidates, tolerance),
    'support'
  );

  return [resistance, support].filter(
    (level): level is AutoPriceLevel => level !== null
  );
};

const pad2 = (value: number) => String(value).padStart(2, '0');

const formatYmd = (year: number, month: number, day: number) =>
  `${year}-${pad2(month)}-${pad2(day)}`;

/**
 * Normalize any date-like value to a calendar YYYY-MM-DD key.
 *
 * - Plain `YYYY-MM-DD` → use as-is (backend to_char path).
 * - ISO/timestamptz → use **local** calendar day so Postgres dates that
 *   serialize as previous-day UTC (e.g. `2026-06-30T18:30:00.000Z` for
 *   2026-07-01 IST midnight) map to the correct trading date.
 */
export const toAnalysisDateKey = (
  value: string | Date | null | undefined
): string | null => {
  if (value == null) return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return formatYmd(
      value.getFullYear(),
      value.getMonth() + 1,
      value.getDate()
    );
  }

  const raw = String(value).trim();
  if (!raw) return null;

  const dateOnly = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) {
    return dateOnly[0];
  }

  const parsed = new Date(raw.includes(' ') ? raw.replace(' ', 'T') : raw);
  if (Number.isNaN(parsed.getTime())) {
    const fallback = raw.match(/^(\d{4}-\d{2}-\d{2})/);
    return fallback ? fallback[1] : null;
  }

  return formatYmd(
    parsed.getFullYear(),
    parsed.getMonth() + 1,
    parsed.getDate()
  );
};

export const formatChartDateLabel = (date: string | undefined) => {
  if (!date) return '--';

  const dateKey = toAnalysisDateKey(date);
  if (!dateKey) return date;

  const [year, month, day] = dateKey.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/** Format a chart x timestamp to the same calendar label as the axis (local). */
export const formatChartTimestampLabel = (timestamp: number) => {
  if (!Number.isFinite(timestamp)) return '--';

  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/** Align DB indicator rows onto candle timestamps by calendar date key. */
export const alignIndicatorSeriesToCandles = (
  candles: ChartCandle[],
  rows: Array<{ analysis_date?: string | Date | null; value?: number | null }>,
  isIntradayPeriod: boolean
): [number, number][] => {
  const valueByDate = new Map<string, number>();

  rows.forEach((row) => {
    const dateKey = toAnalysisDateKey(row.analysis_date);
    const value = Number(row.value);
    if (!dateKey || !Number.isFinite(value)) return;
    valueByDate.set(dateKey, value);
  });

  const points: [number, number][] = [];

  candles.forEach((candle) => {
    const dateKey = toAnalysisDateKey(candle.date);
    if (!dateKey) return;

    const value = valueByDate.get(dateKey);
    if (value === undefined) return;

    points.push([getCandleTimestamp(candle.date, isIntradayPeriod), value]);
  });

  return points;
};

export const getCandleTimestamp = (
  date: string,
  isIntradayPeriod: boolean
) => {
  const normalizedDate = date.trim();
  const dateTimeMatch = normalizedDate.match(
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/
  );
  const dateOnlyMatch = normalizedDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  // EOD / date-only: use UTC noon so axis (local) and Highcharts.dateFormat
  // (UTC by default) always render the same calendar day.
  if (dateOnlyMatch) {
    return Date.UTC(
      Number(dateOnlyMatch[1]),
      Number(dateOnlyMatch[2]) - 1,
      Number(dateOnlyMatch[3]),
      12,
      0,
      0
    );
  }

  if (isIntradayPeriod && dateTimeMatch) {
    return new Date(
      Number(dateTimeMatch[1]),
      Number(dateTimeMatch[2]) - 1,
      Number(dateTimeMatch[3]),
      Number(dateTimeMatch[4]),
      Number(dateTimeMatch[5]),
      Number(dateTimeMatch[6] ?? 0)
    ).getTime();
  }

  // Date-prefixed ISO (e.g. 2026-07-01T00:00:00.000Z): keep the calendar
  // day from the YYYY-MM-DD prefix at UTC noon.
  const dateKey = toAnalysisDateKey(normalizedDate);
  if (dateKey && !isIntradayPeriod) {
    const [year, month, day] = dateKey.split('-').map(Number);
    return Date.UTC(year, month - 1, day, 12, 0, 0);
  }

  const timestamp = new Date(normalizedDate.replace(' ', 'T')).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
};

const getIntradayDateParts = (date: string) => {
  const match = date
    .trim()
    .match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})(?::\d{2})?$/);

  if (!match) return null;

  return {
    dayKey: match[1],
    minutesFromMidnight: Number(match[2]) * 60 + Number(match[3]),
  };
};

export const filterIntradayCandlesToLatestSession = (
  candles: ChartCandle[],
  session: SessionDef | null
) => {
  const latestCandle = candles[candles.length - 1];
  const latestParts = latestCandle
    ? getIntradayDateParts(latestCandle.date)
    : null;

  if (!latestParts) return candles;

  const sameTradingDateCandles = candles.filter((candle) => {
    const parts = getIntradayDateParts(candle.date);
    return parts?.dayKey === latestParts.dayKey;
  });

  if (!session) {
    return sameTradingDateCandles.length > 0 ? sameTradingDateCandles : candles;
  }

  const openMinutes = session.open[0] * 60 + session.open[1];
  const closeMinutes = session.close[0] * 60 + session.close[1];
  const sessionCandles = sameTradingDateCandles.filter((candle) => {
    const parts = getIntradayDateParts(candle.date);

    if (!parts) return false;

    return (
      parts.minutesFromMidnight >= openMinutes &&
      parts.minutesFromMidnight <= closeMinutes
    );
  });

  return sessionCandles.length > 0 ? sessionCandles : sameTradingDateCandles;
};

export const getLatestAvailableIntradayCandles = (
  candles: ChartCandle[],
  dateKey: string | undefined,
  session: SessionDef | null
) => {
  if (!dateKey) {
    return filterIntradayCandlesToLatestSession(candles, session);
  }

  const targetDateCandles = candles.filter(
    (candle) => candle.date.trim().slice(0, 10) === dateKey
  );

  if (targetDateCandles.length > 0) {
    return filterIntradayCandlesToLatestSession(targetDateCandles, session);
  }

  const availableDateKeys = Array.from(
    new Set(candles.map((candle) => candle.date.trim().slice(0, 10)).filter(Boolean))
  ).sort();

  if (availableDateKeys.length === 0) {
    return [];
  }

  const fallbackDateKey = availableDateKeys[availableDateKeys.length - 1];
  const fallbackCandles = candles.filter(
    (candle) => candle.date.trim().slice(0, 10) === fallbackDateKey
  );

  return filterIntradayCandlesToLatestSession(fallbackCandles, session);
};

/** Sum 1-min bar volume for the latest intraday session (matches TechnicalChart 1D header). */
export const computeSessionVolume = (
  rows: unknown,
  dateKey: string | undefined,
  session: SessionDef | null
): number | null => {
  if (!dateKey || !Array.isArray(rows) || rows.length === 0) {
    return null;
  }

  const candles = rows
    .filter((row) =>
      String((row as { date?: string }).date || '').startsWith(dateKey)
    )
    .map((row) => normalizeCandle(row as Record<string, unknown>))
    .filter((row): row is ChartCandle => row !== null);

  if (!candles.length) return null;

  const sessionCandles = filterIntradayCandlesToLatestSession(candles, session);
  if (!sessionCandles.length) return null;

  const total = sessionCandles.reduce(
    (sum, candle) => sum + (candle.volume ?? 0),
    0
  );

  return total > 0 ? total : null;
};

export const getLatestEodVolume = (
  rows: Array<{ date?: string; volume?: unknown }> | undefined
): number | null => {
  if (!rows?.length) return null;

  const latest = [...rows]
    .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')))
    .pop();

  if (!latest) return null;

  return toFiniteNumber(latest.volume as number | string | null | undefined);
};

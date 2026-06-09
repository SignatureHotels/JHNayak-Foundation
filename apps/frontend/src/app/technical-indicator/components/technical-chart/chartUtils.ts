import { ChartCandle } from './types';
import type { SessionDef } from '../../../portfolio/utils/equityMarketSession';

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

export const formatVolume = (value: number | null | undefined) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '--';
  }

  return new Intl.NumberFormat('en-US').format(value);
};

export const getAverageClose = (candles: ChartCandle[], length: number) => {
  if (candles.length < length) return null;

  const slice = candles.slice(-length);
  const total = slice.reduce((sum, candle) => sum + Number(candle.close), 0);

  return total / slice.length;
};

export const normalizeCandle = (
  row: Record<string, unknown>
): ChartCandle | null => {
  const date =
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

  if (!date || open === null || high === null || low === null || close === null) {
    return null;
  }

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

export const getCandleTimestamp = (
  date: string,
  isIntradayPeriod: boolean
) => {
  const normalizedDate = date.trim();
  const dateTimeMatch = normalizedDate.match(
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/
  );
  const dateOnlyMatch = normalizedDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const timestamp =
    isIntradayPeriod && dateTimeMatch
      ? new Date(
          Number(dateTimeMatch[1]),
          Number(dateTimeMatch[2]) - 1,
          Number(dateTimeMatch[3]),
          Number(dateTimeMatch[4]),
          Number(dateTimeMatch[5]),
          Number(dateTimeMatch[6] ?? 0)
        ).getTime()
      : dateOnlyMatch
        ? new Date(
            Number(dateOnlyMatch[1]),
            Number(dateOnlyMatch[2]) - 1,
            Number(dateOnlyMatch[3])
          ).getTime()
        : new Date(normalizedDate.replace(' ', 'T')).getTime();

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

const PRICE_CALCULATION_DECIMALS = 6;

const toPriceCalculationNumber = (
  value: number | string | null | undefined
) => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue)
    ? Number(numericValue.toFixed(PRICE_CALCULATION_DECIMALS))
    : undefined;
};

const toPositivePriceCalculationNumber = (
  value: number | string | null | undefined
) => {
  const numericValue = toPriceCalculationNumber(value);
  return numericValue !== undefined && numericValue > 0
    ? numericValue
    : undefined;
};

const DEFAULT_LIVE_INTRADAY_MAX_AGE_MS = 45 * 60 * 1000;
type ParsedIntradayTimestamp = {
  dateKey: string;
  minutesFromMidnight: number;
  epochMs: number;
};

const getEodDateKey = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  const match = String(value).trim().match(/^(\d{4}-\d{2}-\d{2})/);
  return match?.[1];
};

const isIntradayBarStale = (
  barDate: string | undefined,
  maxAgeMs = DEFAULT_LIVE_INTRADAY_MAX_AGE_MS
): boolean => {
  const parsed = parseIntradayTimestamp(barDate);
  if (!parsed) return true;
  return parsed.epochMs < Date.now() - maxAgeMs;
};

const parseIntradayTimestamp = (
  value: unknown
): ParsedIntradayTimestamp | null => {
  const raw = String(value ?? '').trim();
  const match = raw.match(
    /^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})(?::\d{2})?/
  );

  if (match) {
    const hour = Number(match[2]);
    const minute = Number(match[3]);
    if (Number.isFinite(hour) && Number.isFinite(minute)) {
      return {
        dateKey: match[1],
        minutesFromMidnight: hour * 60 + minute,
        epochMs: new Date(raw.replace(' ', 'T')).getTime(),
      };
    }
  }

  const parsed = new Date(raw.replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime())) return null;

  return {
    dateKey: raw.slice(0, 10),
    minutesFromMidnight: parsed.getHours() * 60 + parsed.getMinutes(),
    epochMs: parsed.getTime(),
  };
};

export const hasFreshIntradayPrice = (
  intradayData: any[] | undefined,
  _eodData?: any[],
  maxAgeMs = DEFAULT_LIVE_INTRADAY_MAX_AGE_MS
) => {
  if (!intradayData || intradayData.length === 0) return false;

  const parsedRows = intradayData
    .map((row) => ({
      row,
      parsed: parseIntradayTimestamp(row?.date),
    }))
    .filter(
      (item): item is { row: any; parsed: ParsedIntradayTimestamp } =>
        item.parsed !== null
    )
    .sort((a, b) => {
      const dateCompare = a.parsed.dateKey.localeCompare(b.parsed.dateKey);
      if (dateCompare !== 0) return dateCompare;
      return a.parsed.minutesFromMidnight - b.parsed.minutesFromMidnight;
    });

  const latest = parsedRows[parsedRows.length - 1];
  if (!latest) return false;

  const latestDateKey = latest.parsed.dateKey;
  const latestMinute = latest.parsed.minutesFromMidnight;

  const priorDayCloseMinutes = Array.from(
    parsedRows.reduce((acc, item) => {
      if (item.parsed.dateKey === latestDateKey) return acc;
      const previous = acc.get(item.parsed.dateKey);
      acc.set(
        item.parsed.dateKey,
        previous === undefined
          ? item.parsed.minutesFromMidnight
          : Math.max(previous, item.parsed.minutesFromMidnight)
      );
      return acc;
    }, new Map<string, number>())
      .values()
  ).sort((a, b) => a - b);

  const inferredCloseMinute =
    priorDayCloseMinutes.length > 0
      ? priorDayCloseMinutes[Math.floor(priorDayCloseMinutes.length / 2)]
      : undefined;

  if (inferredCloseMinute !== undefined) {
    return latestMinute < inferredCloseMinute;
  }

  // FMP intraday timestamps are exchange-local strings without a timezone.
  // Parsing them in the browser timezone can put active markets east of the
  // user (for example Hong Kong from India) slightly in the "future". This is
  // only a fallback when the endpoint has no prior day to infer a close minute.
  return latest.parsed.epochMs >= Date.now() - maxAgeMs;
};

export const getPriceDisplayDecimals = (
  price: number | string | null | undefined
) => {
  const numericPrice = toPriceCalculationNumber(price);
  return numericPrice !== undefined && numericPrice > 0 && numericPrice < 1
    ? 5
    : 2;
};

export const getPercentDisplayDecimals = (
  _referencePrice?: number | string | null
) => 2;

export const resolveDayChangePctWithYfinanceFallback = (
  dayPriceChangePct: number | string | null | undefined,
  yfinanceChangePct: number | string | null | undefined,
  referencePrice?: number | string | null,
  yfinanceClosingPrice?: number | string | null
) => {
  const dbChangePct = toPriceCalculationNumber(dayPriceChangePct);
  const yfinancePct = toPriceCalculationNumber(yfinanceChangePct);
  const yfinancePrice = toPriceCalculationNumber(yfinanceClosingPrice);
  const shouldUseYfinance =
    yfinancePct !== undefined &&
    yfinancePrice !== undefined &&
    yfinancePrice > 0;

  if (shouldUseYfinance) {
    return yfinancePct;
  }

  if (referencePrice !== undefined) {
    return dbChangePct ?? yfinancePct ?? 0;
  }

  if (dbChangePct === undefined) {
    return yfinancePct ?? 0;
  }

  if (yfinancePct !== undefined && dbChangePct < yfinancePct) {
    return yfinancePct;
  }

  return dbChangePct;
};

export const resolvePriceWithYfinanceFallback = (
  price: number | string | null | undefined,
  yfinanceClosingPrice: number | string | null | undefined
) => {
  const yfinancePrice = toPriceCalculationNumber(yfinanceClosingPrice);
  const dbPrice = toPriceCalculationNumber(price);

  if (yfinancePrice !== undefined && yfinancePrice > 0) {
    return yfinancePrice;
  }

  return dbPrice ?? 0;
};

export const resolveDayChangeValueWithYfinanceFallback = (
  dayPriceChange: number | string | null | undefined,
  yfinancePriceChange: number | string | null | undefined,
  referencePrice?: number | string | null,
  yfinanceClosingPrice?: number | string | null
) => {
  const yfinanceChange = toPriceCalculationNumber(yfinancePriceChange);
  const dbChange = toPriceCalculationNumber(dayPriceChange);
  const yfinancePrice = toPriceCalculationNumber(yfinanceClosingPrice);

  if (
    yfinanceChange !== undefined &&
    yfinancePrice !== undefined &&
    yfinancePrice > 0
  ) {
    return yfinanceChange;
  }

  return dbChange ?? yfinanceChange ?? 0;
};

export type FmpSessionPriceSource = 'intraday' | 'eod' | 'none';

export type FmpSessionPriceResult = {
  currentPrice?: number;
  previousClose?: number;
  priceChange: number;
  percentChange: number;
  status: 'ok' | 'insufficient_data' | 'error';
  source: FmpSessionPriceSource;
};

const resolvePreviousCloseFromEod = (
  sortedEodDesc: Array<{ date?: string; close?: number | string | null }>,
  currentPriceDate: string
): number | undefined => {
  const truePreviousEod = sortedEodDesc.find((eod) => {
    const eodDate =
      getEodDateKey(eod.date) ||
      new Date(eod.date || '').toISOString().split('T')[0];
    return eodDate < currentPriceDate;
  });
  if (truePreviousEod) {
    return toPriceCalculationNumber(truePreviousEod.close);
  }
  return toPriceCalculationNumber(sortedEodDesc[1]?.close);
};

const buildFmpSessionOkResult = (
  currentPrice: number,
  previousClose: number,
  source: FmpSessionPriceSource
): FmpSessionPriceResult => {
  const rawPriceChange = currentPrice - previousClose;
  const priceChange = Number(
    rawPriceChange.toFixed(PRICE_CALCULATION_DECIMALS)
  );
  const percentChange = Number(
    ((rawPriceChange / previousClose) * 100).toFixed(
      PRICE_CALCULATION_DECIMALS
    )
  );
  return {
    currentPrice,
    previousClose,
    priceChange,
    percentChange,
    status: 'ok',
    source,
  };
};

/** Official daily close vs prior session — used when the exchange is closed (ignores 1-min). */
export const calculateEodSessionChange = (
  eodData: any[] | undefined
): FmpSessionPriceResult => {
  if (!eodData?.length) {
    return {
      priceChange: 0,
      percentChange: 0,
      status: 'insufficient_data',
      source: 'none',
    };
  }

  const sortedEod = [...eodData].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const currentPrice = toPriceCalculationNumber(sortedEod[0]?.close);
  const currentPriceDate =
    getEodDateKey(sortedEod[0]?.date) ||
    new Date(sortedEod[0]?.date || '').toISOString().split('T')[0];
  const previousClose = resolvePreviousCloseFromEod(sortedEod, currentPriceDate);

  if (
    currentPrice === undefined ||
    previousClose === undefined ||
    previousClose === 0
  ) {
    return {
      currentPrice,
      previousClose,
      priceChange: 0,
      percentChange: 0,
      status: 'error',
      source: 'none',
    };
  }

  return buildFmpSessionOkResult(currentPrice, previousClose, 'eod');
};

/** Latest 1-min close vs prior EOD — used while the exchange is open (or lunch with fresh bars). */
export const calculateLive1MinSessionChange = (
  intradayData: any[] | undefined,
  eodData: any[] | undefined
): FmpSessionPriceResult => {
  if (!intradayData?.length || !eodData?.length) {
    return {
      priceChange: 0,
      percentChange: 0,
      status: 'insufficient_data',
      source: 'none',
    };
  }

  const sortedIntraday = [...intradayData].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const latestIntraday = sortedIntraday[0];
  const currentPrice = toPriceCalculationNumber(latestIntraday?.close);
  const currentPriceDate =
    parseIntradayTimestamp(latestIntraday?.date)?.dateKey ||
    getEodDateKey(latestIntraday?.date) ||
    new Date(latestIntraday?.date || '').toISOString().split('T')[0];

  const sortedEod = [...eodData].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const previousClose = resolvePreviousCloseFromEod(sortedEod, currentPriceDate);

  if (
    currentPrice === undefined ||
    previousClose === undefined ||
    previousClose === 0
  ) {
    return {
      currentPrice,
      previousClose,
      priceChange: 0,
      percentChange: 0,
      status: 'error',
      source: 'none',
    };
  }

  return buildFmpSessionOkResult(currentPrice, previousClose, 'intraday');
};

const getLatestEodDateKey = (
  eodData: any[] | undefined
): string | undefined => {
  if (!eodData?.length) return undefined;
  const sorted = [...eodData].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  return getEodDateKey(sorted[0]?.date);
};

const getLatestIntradayDateKey = (
  intradayData: any[] | undefined
): string | undefined => {
  if (!intradayData?.length) return undefined;
  const sorted = [...intradayData].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  return parseIntradayTimestamp(sorted[0]?.date)?.dateKey;
};

/**
 * FMP-only display policy:
 * - Market open → 1-min intraday (fresh bars only)
 * - Market closed → EOD when latest EOD is from today (or newer than intraday)
 * - Lunch (closed + intraday newer than EOD) → 1-min
 * - No FMP → caller falls back to DB / hourly yfinance columns
 */
export const resolveFmpSessionPrice = (
  intradayData: any[] | undefined,
  eodData: any[] | undefined,
  isMarketOpen: boolean
): FmpSessionPriceResult => {
  const freshIntraday = hasFreshIntradayPrice(intradayData, eodData);

  if (isMarketOpen) {
    if (freshIntraday) {
      const live = calculateLive1MinSessionChange(intradayData, eodData);
      if (live.status === 'ok') return live;
    }
    // FMP bars are exchange-local strings; fresh check can fail across timezones
    // (e.g. US session viewed from IST). Still use 1-min when bars exist.
    if (intradayData?.length) {
      const live = calculateLive1MinSessionChange(intradayData, eodData);
      if (live.status === 'ok') return live;
    }
    const eodWhileOpen = calculateEodSessionChange(eodData);
    if (eodWhileOpen.status === 'ok') return eodWhileOpen;

    return {
      priceChange: 0,
      percentChange: 0,
      status: 'insufficient_data',
      source: 'none',
    };
  }

  const eod = calculateEodSessionChange(eodData);
  const eodDateKey = getLatestEodDateKey(eodData);
  const intradayDateKey = getLatestIntradayDateKey(intradayData);

  // After the bell: today's EOD close beats the last 1-min bar (e.g. AU 7.99 vs 8.00).
  const shouldPreferEodWhenClosed =
    eod.status === 'ok' &&
    eodDateKey !== undefined &&
    (intradayDateKey === undefined || eodDateKey >= intradayDateKey);

  if (shouldPreferEodWhenClosed) {
    return eod;
  }

  if (freshIntraday) {
    const lunch = calculateLive1MinSessionChange(intradayData, eodData);
    if (lunch.status === 'ok') return lunch;
  }

  if (eod.status === 'ok') return eod;

  return {
    priceChange: 0,
    percentChange: 0,
    status: 'insufficient_data',
    source: 'none',
  };
};

export const resolveStockPriceDisplay = ({
  price,
  yfinanceClosingPrice,
  dayPriceChangePct,
  yfinanceChangePct,
  dayPriceChange,
  yfinancePriceChange,
  livePrice,
  liveChangePct,
  liveChangeValue,
  afterMarketPrice,
  hasLiveIntraday,
}: {
  price: number | string | null | undefined;
  yfinanceClosingPrice?: number | string | null;
  dayPriceChangePct?: number | string | null;
  yfinanceChangePct?: number | string | null;
  dayPriceChange?: number | string | null;
  yfinancePriceChange?: number | string | null;
  livePrice?: number | string | null;
  liveChangePct?: number | string | null;
  liveChangeValue?: number | string | null;
  afterMarketPrice?: number | string | null;
  hasLiveIntraday?: boolean;
}) => {
  const fallbackPrice = resolvePriceWithYfinanceFallback(
    price,
    yfinanceClosingPrice
  );
  const fallbackChangePct = resolveDayChangePctWithYfinanceFallback(
    dayPriceChangePct,
    yfinanceChangePct,
    price,
    yfinanceClosingPrice
  );
  const fallbackChangeValue = resolveDayChangeValueWithYfinanceFallback(
    dayPriceChange,
    yfinancePriceChange,
    price,
    yfinanceClosingPrice
  );
  const liveDisplayPrice = toPositivePriceCalculationNumber(livePrice);
  const liveDisplayChangePct = toPriceCalculationNumber(liveChangePct);
  const liveDisplayChangeValue = toPriceCalculationNumber(liveChangeValue);
  const afterMarketDisplayPrice =
    toPositivePriceCalculationNumber(afterMarketPrice);
  const shouldUseLivePrice = Boolean(hasLiveIntraday && liveDisplayPrice);

  const displayPrice = shouldUseLivePrice
    ? liveDisplayPrice ?? afterMarketDisplayPrice ?? fallbackPrice
    : afterMarketDisplayPrice ?? fallbackPrice;
  const displayChangePct = shouldUseLivePrice
    ? liveDisplayChangePct ?? fallbackChangePct
    : fallbackChangePct;
  const displayChangeValue = shouldUseLivePrice
    ? liveDisplayChangeValue ?? fallbackChangeValue
    : fallbackChangeValue;

  return {
    displayPrice,
    displayChangePct,
    displayChangeValue,
    priceDecimals: getPriceDisplayDecimals(displayPrice),
    percentDecimals: getPercentDisplayDecimals(displayPrice),
    changeDecimals: getPriceDisplayDecimals(displayPrice),
  };
};

/**
 * Calculates intraday price change and percentage based on FMP documentation
 * currentPrice = latest 1-min candle close
 * previousClose = previous trading day close (eod index 1)
 */
export const calculateIntradayChange = (
  intradayData: any[] | undefined,
  eodData: any[] | undefined
) => {
  if (!eodData || eodData.length < 2) {
    return {
      currentPrice: undefined,
      previousClose: undefined,
      priceChange: 0,
      percentChange: 0,
      status: 'insufficient_data',
    };
  }

  // Sort EOD by date DESC to ensure eod[1] is previous trading day
  const sortedEod = [...eodData].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Select currentPrice by comparing timestamps
  let currentPrice: number | undefined;
  let priceSourceDate: string | undefined;

  const latestEod = sortedEod[0];
  const sortedIntraday =
    intradayData && intradayData.length > 0
      ? [...intradayData].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
      : null;
  const latestIntraday = sortedIntraday?.[0];

  const eodTime = latestEod ? new Date(latestEod.date).getTime() : 0;
  const intradayTime = latestIntraday ? new Date(latestIntraday.date).getTime() : 0;

  // 1. Select currentPrice: prefer live 1m bars, but fall back to same-day EOD when
  // cached intraday is stale (e.g. backend Redis serving bars that stop at 11:32).
  if (latestIntraday && intradayTime >= eodTime) {
    const intradayClose = toPriceCalculationNumber(latestIntraday.close);
    const eodClose = toPriceCalculationNumber(latestEod?.close);
    const eodDateKey = getEodDateKey(latestEod?.date);
    const intradayDateKey = parseIntradayTimestamp(latestIntraday.date)?.dateKey;
    const sameDayEod =
      eodDateKey !== undefined &&
      intradayDateKey !== undefined &&
      eodDateKey === intradayDateKey;

    if (
      sameDayEod &&
      eodClose !== undefined &&
      isIntradayBarStale(latestIntraday.date)
    ) {
      currentPrice = eodClose;
      priceSourceDate = latestEod.date;
    } else {
      currentPrice = intradayClose;
      priceSourceDate = latestIntraday.date;
    }
  } else if (latestEod) {
    currentPrice = toPriceCalculationNumber(latestEod.close);
    priceSourceDate = latestEod.date;
  }

  // 2. Select previousClose: Find the first EOD record STRICTLY older than currentPrice date
  // This handles cases where eod[0] is already "yesterday" (like MicroPort 0853.HK)
  let previousClose: number | undefined;

  if (currentPrice !== undefined && sortedEod.length > 0) {
    const currentPriceDate =
      getEodDateKey(priceSourceDate) ||
      new Date(priceSourceDate || '').toISOString().split('T')[0];

    // Find first record where eod.date < currentPriceDate
    const truePreviousEod = sortedEod.find(eod => eod.date < currentPriceDate);

    if (truePreviousEod) {
      previousClose = toPriceCalculationNumber(truePreviousEod.close);
    } else {
      // Fallback: if all EODs are same day or newer (unlikely), use index 1
      previousClose = toPriceCalculationNumber(sortedEod[1]?.close);
    }
  }

  if (currentPrice === undefined || previousClose === undefined || previousClose === 0) {
    return {
      currentPrice,
      previousClose,
      priceChange: 0,
      percentChange: 0,
      status: 'error',
    };
  }

  const rawPriceChange = currentPrice - previousClose;
  const priceChange = Number(
    rawPriceChange.toFixed(PRICE_CALCULATION_DECIMALS)
  );
  const percentChange = Number(
    ((rawPriceChange / previousClose) * 100).toFixed(
      PRICE_CALCULATION_DECIMALS
    )
  );

  return {
    currentPrice,
    previousClose,
    priceChange,
    percentChange,
    status: 'ok',
  };
};

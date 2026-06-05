const PRICE_CALCULATION_DECIMALS = 6;

const toPriceCalculationNumber = (
  value: number | string | null | undefined
) => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue)
    ? Number(numericValue.toFixed(PRICE_CALCULATION_DECIMALS))
    : undefined;
};

export const resolveDayChangePctWithYfinanceFallback = (
  dayPriceChangePct: number | string | null | undefined,
  yfinanceChangePct: number | string | null | undefined,
  referencePrice?: number | string | null
) => {
  const dbChangePct = toPriceCalculationNumber(dayPriceChangePct);
  const yfinancePct = toPriceCalculationNumber(yfinanceChangePct);
  const price = toPriceCalculationNumber(referencePrice);
  const shouldUseYfinance =
    yfinancePct !== undefined && (price === undefined || price < 1);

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

  if (yfinancePrice !== undefined && (dbPrice === undefined || dbPrice < 1)) {
    return yfinancePrice;
  }

  return dbPrice ?? 0;
};

export const resolveDayChangeValueWithYfinanceFallback = (
  dayPriceChange: number | string | null | undefined,
  yfinancePriceChange: number | string | null | undefined,
  referencePrice?: number | string | null
) => {
  const yfinanceChange = toPriceCalculationNumber(yfinancePriceChange);
  const dbChange = toPriceCalculationNumber(dayPriceChange);
  const price = toPriceCalculationNumber(referencePrice);

  if (yfinanceChange !== undefined && (price === undefined || price < 1)) {
    return yfinanceChange;
  }

  return dbChange ?? yfinanceChange ?? 0;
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
  
  const latestEod = sortedEod[0];
  const sortedIntraday = intradayData && intradayData.length > 0
    ? [...intradayData].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    : null;
  const latestIntraday = sortedIntraday?.[0];

  const eodTime = latestEod ? new Date(latestEod.date).getTime() : 0;
  const intradayTime = latestIntraday ? new Date(latestIntraday.date).getTime() : 0;

  // 1. Select currentPrice: Priority to the most recent timestamp
  if (latestIntraday && intradayTime >= eodTime) {
    currentPrice = toPriceCalculationNumber(latestIntraday.close);
  } else if (latestEod) {
    currentPrice = toPriceCalculationNumber(latestEod.close);
  }

  // 2. Select previousClose: Find the first EOD record STRICTLY older than currentPrice date
  // This handles cases where eod[0] is already "yesterday" (like MicroPort 0853.HK)
  let previousClose: number | undefined;

  if (currentPrice !== undefined && sortedEod.length > 0) {
    const currentPriceDate = new Date(latestIntraday?.date || latestEod?.date || '').toISOString().split('T')[0];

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

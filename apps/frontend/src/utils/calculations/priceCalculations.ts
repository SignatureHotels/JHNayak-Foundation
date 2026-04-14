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

  // If intraday is more recent or equal, use it (granularity wins)
  if (latestIntraday && intradayTime >= eodTime) {
    currentPrice = latestIntraday.close;
  } else if (latestEod) {
    currentPrice = latestEod.close;
  }

  const previousClose = sortedEod[1].close;

  if (currentPrice === undefined || previousClose === undefined || previousClose === 0) {
    return {
      currentPrice,
      previousClose,
      priceChange: 0,
      percentChange: 0,
      status: 'error',
    };
  }

  const priceChange = currentPrice - previousClose;
  const percentChange = (priceChange / previousClose) * 100;

  return {
    currentPrice,
    previousClose,
    priceChange,
    percentChange,
    status: 'ok',
  };
};

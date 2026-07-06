import { useEffect, useMemo, useState } from 'react';
import {
  resolveFmpSessionPrice,
  resolveStockPriceDisplay,
} from '../../utils';
import { useAfterMarketData } from './useAfterMarketData';
import { useHistoricalPriceEod } from './useHistoricalPriceEod';
import { useRealtimePrices } from './useRealtimePrices';
import { useStockChartMetadata } from './useStockChartMetadata';
import { useStocksDetails } from './useStocksDetails';
import type { StockSessionInput } from '../../app/portfolio/utils/exchangeSession.config';
import { buildStockSessionInput } from '../../app/portfolio/utils/exchangeSession.config';
import {
  INTRADAY_LIVE_REFETCH_MS,
  getSessionCloseForStock,
  getSessionOpenForStock,
  getTradingDateKey,
  isStockMarketOpen,
  resolveActiveExchangeSession,
  shouldPollIntradayForInsights,
} from '../../app/portfolio/utils/equityMarketSession';

export const useResolvedStockPriceDisplay = (
  stockId: number,
  ticker?: string
) => {
  const { data: stocksDetails } = useStocksDetails(ticker || '', !!ticker);
  const { data: chartMeta } = useStockChartMetadata(ticker || '', !!ticker);

  const listingTicker = stocksDetails?.ticker?.trim() || '';

  const sessionInput = useMemo<StockSessionInput>(
    () =>
      stocksDetails
        ? buildStockSessionInput({
            ticker: stocksDetails.ticker,
            exchange: stocksDetails.exchange,
            country_name_display: stocksDetails.country_name_display,
            country_name: stocksDetails.country_name,
          })
        : {
            ticker: listingTicker || ticker?.trim() || '',
            countryNameDisplay: undefined,
            countryName: undefined,
          },
    [stocksDetails, listingTicker, ticker]
  );

  const exchangeSession = useMemo(
    () => resolveActiveExchangeSession(sessionInput),
    [sessionInput]
  );

  const [sessionClock, setSessionClock] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setSessionClock((n) => n + 1), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const pollIntraday = useMemo(() => {
    void sessionClock;
    return shouldPollIntradayForInsights(sessionInput);
  }, [sessionClock, sessionInput]);

  // FMP realtime/EOD keys must match ingest listing ticker (CNC.V), not canonical (CNC.CA).
  const fmpSymbol = useMemo(
    () => listingTicker || chartMeta?.stock_ticker || '',
    [listingTicker, chartMeta?.stock_ticker]
  );

  const symbols = useMemo(() => (fmpSymbol ? [fmpSymbol] : []), [fmpSymbol]);

  const { data: realtimeBySymbol, isLoading: intradayLoading } = useRealtimePrices(
    symbols,
    !!fmpSymbol && pollIntraday,
    {
      refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
      refetchIntervalInBackground: false,
    }
  );

  const { data: historicalData = {} } = useHistoricalPriceEod(
    symbols,
    7,
    !!fmpSymbol
  );

  const { data: afterMarketData } = useAfterMarketData(stockId, !!stockId);

  const mostRecentAfterMarket = useMemo(() => {
    if (!afterMarketData || afterMarketData.length === 0) return undefined;
    return [...afterMarketData]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .pop();
  }, [afterMarketData]);

  const isMarketOpen = useMemo(() => {
    void sessionClock;
    return isStockMarketOpen(sessionInput);
  }, [sessionInput, sessionClock]);

  const intradayRecords = isMarketOpen
    ? realtimeBySymbol?.[fmpSymbol]
    : undefined;
  const eodRecords = historicalData[fmpSymbol];

  const fmpSession = useMemo(
    () => resolveFmpSessionPrice(intradayRecords, eodRecords, isMarketOpen),
    [intradayRecords, eodRecords, isMarketOpen]
  );

  const hasFmpSession = fmpSession.status === 'ok' && fmpSession.source !== 'none';

  const tradingDateKey = useMemo(
    () => getTradingDateKey(exchangeSession),
    [exchangeSession, sessionClock]
  );

  const sessionClose = useMemo(
    () => getSessionCloseForStock(sessionInput),
    [sessionInput]
  );

  const sessionOpen = useMemo(
    () => getSessionOpenForStock(sessionInput),
    [sessionInput]
  );

  return {
    ...resolveStockPriceDisplay({
      price: stocksDetails?.last_price_local_curr,
      yfinanceClosingPrice: stocksDetails?.yfinance_closing_price,
      dayPriceChangePct: stocksDetails?.day_price_change_pct,
      yfinanceChangePct: stocksDetails?.yfinance_close_price_change_pct,
      dayPriceChange: stocksDetails?.day_price_change_local_curr,
      yfinancePriceChange: stocksDetails?.yfinance_close_price_change,
      livePrice: fmpSession.currentPrice,
      liveChangePct: fmpSession.percentChange,
      liveChangeValue: fmpSession.priceChange,
      afterMarketPrice: mostRecentAfterMarket?.off_market_price,
      hasLiveIntraday: hasFmpSession,
    }),
    hasLiveIntraday: hasFmpSession,
    fmpSessionSource: fmpSession.source,
    isMarketOpen,
    pollIntraday,
    intradayLoading,
    sessionInput,
    exchangeSession,
    tradingDateKey,
    sessionClose,
    sessionOpen,
    stocksDetails,
    stockSymbol: fmpSymbol,
    fmpListingTicker: fmpSymbol,
    realtimeBySymbol,
    historicalData,
  };
};
